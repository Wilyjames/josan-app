// ============================================================
//  26.12.2026 · JUMEAU-2 — EIN IMPORT NIMMT EINE ZUGESAGTE SCHICHT WEG : DIE PERSON ERFÄHRT ES.
//
//  Von Hand entfernt bekommt sie « Schicht entfernt » (App.jsx, meldeEntfernt). Der Import einer Woche schrieb den neuen
//  Plan ohne ein Wort : wer zugesagt hatte, stand nicht mehr darin und wusste es nicht.
//  HIER : nach dem Import wird EINMAL gefragt, mit Namen und Schichten ; erst das Ja schickt die Glocken — derselbe Text,
//  dieselbe Art wie von Hand. Nur Schichten ab heute. Wer am selben Tag auf derselben Baustelle weiter im Plan steht, hat
//  nur den Platz gewechselt und bekommt nichts.
//  Schlüssel `dispo:import_bescheid_1226`, AUS. Fiche : docs/schalter/dispo-import-bescheid-1226.md
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { heuteIso } from "../dates.js";
import { tt } from "../../i18n.js";
import { bestaetigteZiele, entzugMeldung, nochSeine, schichtOrt, zieleImKasten } from "./bestaetigteSchichtSchutz.js";

export const IMPORT_BESCHEID_SCHALTER = "dispo:import_bescheid_1226";
export const importBescheidAn = () => { try { return schalterAn(IMPORT_BESCHEID_SCHALTER) === true; } catch { return false; } };

/** Zugesagte Schichten ab `heute`, die der Import weggenommen hat : [{ name, maId, weekTag, wi, bi, pi, d, ort }]. */
export function importEntfernte({ alte = [], neue = [], conf2, heute = heuteIso() }) {
  const aus = [], gesehen = new Set();
  for (const alt of alte) {
    const wi = neue.findIndex((w) => w && alt && w.tag === alt.tag), neu = neue[wi]; if (!neu || neu === alt) continue;
    const ziele = (alt.blocks || []).flatMap((_, bi) => zieleImKasten({ week: alt, bi }));
    for (const z of bestaetigteZiele({ conf2, week: alt, ziele })) {
      const ort = schichtOrt({ week: alt, bi: z.bi, d: z.d, eintrag: z.eintrag }), k = `${alt.tag}|${z.maId || z.name}|${z.d}|${ort.uhrzeit}|${ort.baustelle}`;
      if (!ort.datum || ort.datum < heute || gesehen.has(k) || nochSeine(neu, z.bi, z.d, z.name, z.maId, ort.baustelle)) continue;
      gesehen.add(k); aus.push({ name: z.name, maId: z.maId, weekTag: alt.tag, wi, bi: z.bi, pi: z.pi, d: z.d, ort });
    }
  }
  return aus;
}

/** Fragt einmal, schickt nach dem Ja. Rendert { offen, gesendet, ohneKennung, nicht } oder null (nichts zu sagen, Schlüssel AUS). */
export async function importBescheid({ alte, neue, conf2, frage, sende, maIdVon = () => "", heute }) {
  if (!importBescheidAn()) return null;
  const l = importEntfernte({ alte, neue, conf2, ...(heute ? { heute } : {}) }).map((x) => ({ ...x, maId: x.maId || maIdVon(x.name) || "" })); if (!l.length) return null;
  const leute = new Set(l.map((x) => x.maId || x.name)).size, zeile = (x) => `${x.name} · ${tt(x.ort.tagWort)} ${x.ort.datumKurz} · ${x.ort.uhrzeit} · ${x.ort.baustelle}`;
  const ja = await frage({ titel: leute === 1 ? tt("Eine Person hatte zugesagt und steht nicht mehr im Plan") : `${leute} ${tt("Personen hatten zugesagt und stehen nicht mehr im Plan")}`, gefahr: false,
    text: tt("Der Import hat ihre Schichten ersetzt. Sollen sie Bescheid bekommen?"), details: l.map(zeile).join("\n"), okLabel: tt("Bescheid geben") });
  const aus = { offen: l.length, gesendet: 0, ohneKennung: [], nicht: [] }; if (!ja) return aus;
  for (const x of l) {
    if (!x.maId) { aus.ohneKennung.push(x.name); continue; }
    try { await sende({ id: `schicht-entfernt:${x.weekTag}:${x.bi}:${x.d}:${x.pi}:${x.maId}`, ...entzugMeldung({ maId: x.maId, ort: x.ort, wi: x.wi, weekTag: x.weekTag, bi: x.bi }, tt) }); aus.gesendet += 1; } catch { aus.nicht.push(x.name); }
  }
  return aus;
}

/** Der Satz danach. */
export function bescheidSatz(r) {
  if (!r) return ""; if (!r.gesendet && !r.ohneKennung.length && !r.nicht.length) return tt("Es wurde kein Bescheid gegeben.");
  return [`${r.gesendet} ${tt(r.gesendet === 1 ? "Bescheid gegeben" : "Bescheide gegeben")}`, r.ohneKennung.length ? `${tt("nicht erreichbar, bitte selbst anrufen")}: ${[...new Set(r.ohneKennung)].join(", ")}` : "", r.nicht.length ? `${tt("nicht gesendet")}: ${[...new Set(r.nicht)].join(", ")}` : ""].filter(Boolean).join(" · ");
}
