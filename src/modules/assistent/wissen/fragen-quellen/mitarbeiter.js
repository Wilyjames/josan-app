// JOSAN · sources des questions MITARBEITER (S1-FRAGEN) : les lectures que SES écrans font déjà (Stunden, Urlaub, Unterkunft, Fahrgemeinschaft, Dein Stand).
// Rien d'une autre personne ne sort d'ici : chaque liste est réduite à la personne (nurIch1219.js sous la clé, sinon la règle de l'écran). Lecture seule ; une lecture tombée rend null.
import { leseFehlerFuer } from "../../../../lib/leseFehler.js";
import { frischGelesen } from "../../../../lib/storage.js";
import { gleicherName } from "../../../../lib/format.js";
import { nurIchAn, eigeneUnterkuenfte, eigeneFahrgemeinschaften, eigenesFahrzeug } from "../../../maHeute/nurIch1219.js";
import { kv } from "./grund.js";

const txt = (v) => String(v == null ? "" : v).trim();
const gelesen = (...k) => !leseFehlerFuer(k) && k.every((y) => frischGelesen(y));
const wer = (ctx) => ({ id: txt(ctx.person && ctx.person.maId), name: txt(ctx.person && ctx.person.name) });
const istIch = (p, { id, name }) => !!p && ((!!id && txt(p.maId) === id) || (!nurIchAn() && !!name && gleicherName(p.name, name)));
const akte = (sd, { id, name }) => { const M = (sd && sd.mitarbeiter) || []; return (id && M.find((m) => m && txt(m.id) === id)) || (nurIchAn() ? null : M.find((m) => m && gleicherName(m.name, name))) || null; };

/** Les heures de la feuille « Stunden », avec ses propres fonctions (S = maDesign2/stunden/Stunden.jsx), pour une période au lieu d'un mois affiché. Minutes nettes. */
export function stundenRechner({ S, W, T, Sp, B, N, D, G, L, karte, sd }) {
  return ({ weeks, name, maId, jetzt, von, bis }) => {
    const alle = W.allEinsaetze({ weeks }).filter((e) => N.stundenSchichtGehoert(e, name, maId)).map((e) => ({ ...e, date: D.dayDate(e.monday, e.tag) }))
      .filter((e) => e.date && (e.wirk.zaehlt || (W.geplanteSchicht(e) && !T.istGeleistet(e, jetzt)))).map((e) => ({ ...e, sp: { ...Sp.spiegelFuer(e, karte), pruef: S.wirdGeprueft(karte, e), konstat: S.konstatWartet(karte, e), gemeldet: G.gemeldeteZeit(karte, e), lohn: L.maIstLage(karte && typeof karte.istFuer === "function" ? karte.istFuer(e) : null, { name }) } }));
    const teil = T.maStundenTeilen(alle, jetzt), heute = D.isoDay(jetzt), rows = [...teil.geleistet.map((e) => S.zeile(e, heute)), ...teil.geplant.map((e) => S.zeile({ ...e, geplant: true }, heute))];
    const boden = B.maTagesBoden(rows.filter((r) => !r.geplant && r.src !== "konstat"), { name, sd, offeneTage: rows.filter((r) => r.geplant).map((r) => r.e.date) });
    const drin = (r) => { const t = D.isoDay(r.e.date); return t >= von && t <= bis; }, done = rows.filter((r) => !r.geplant && drin(r)).map((r) => ({ ...r, boden: boden.get(r.id) || 0 }));
    const { net, wartet } = S.stundenSumme(done);
    return { netto: net, wartet, geplant: rows.filter((r) => r.geplant && drin(r)).reduce((n, r) => n + r.net, 0), schichten: done.length, ohneIst: done.filter((r) => r.istFehlt).length };
  };
}
export async function stundenModule() {
  const [S, W, T, Sp, B, N, D, G, L] = await Promise.all([import("../../../maDesign2/stunden/Stunden.jsx"), import("../../../../lib/woche.js"), import("../../../zeitbefund/maStundenZeitraum.js"), import("../../../zeitbefund/spiegel.js"), import("../../../zeitbefund/maTagesBoden.js"), import("../../../maDesign2/stunden/stundenNachFiche.js"), import("../../../../lib/dates.js"), import("../../../maDesign2/stunden/gemeldet.js"), import("../../../zeitbefund/maLohnSicht.js")]);
  return { S, W, T, Sp, B, N, D, G, L };
}

export const QUELLEN = {
  async maZeiten() {
    const [{ befundKarte }, { ZEITBEFUND_KEY }] = await Promise.all([import("../../../zeitbefund/leser.js"), import("../../../zeitbefund/logic.js")]);
    const [M, sd, ...z] = await Promise.all([stundenModule(), kv("app:stammdaten", {}), ...["state:anwesen", "state:ist", "state:durchfuehrung", "state:antraege", "state:conf2", ZEITBEFUND_KEY].map((k) => kv(k, k === "state:antraege" ? [] : {}))]);
    const [anwesen, ist, durchfuehrung, antraege, conf, zusatz] = z; if (!sd || [anwesen, ist, durchfuehrung, antraege, conf].some((y) => y === null)) return null;
    const karte = befundKarte({ anwesen, ist, durchfuehrung, antraege, conf, zusatz });
    return { karte, rechner: stundenRechner({ ...M, karte, sd }) };
  },
  async maUrlaub(ctx) {
    const [{ verwaltungRepository }, { feiertageFuerKonto }, { antragGehoertZu }, sd, antraege, buero] = await Promise.all([import("../../../verwaltung/repository.js"), import("../../../abwesenheit/wirkung.js"), import("../../../verwaltung/antragZuordnung.js"), kv("app:stammdaten", null), kv("state:antraege", []), kv("state:buero", [])]);
    const v = await verwaltungRepository.uebersicht(); if (!sd || !v || !v.urlaubKonto || !Array.isArray(antraege) || !Array.isArray(buero) || leseFehlerFuer("state:verwaltung")) return null;
    const ma = akte(sd, wer(ctx)); if (!ma) return { ma: null, konto: {}, antraege: [], buero: [], schulungen: [], feiertage: [] };
    const konto = v.urlaubKonto[ma.id] || {};
    return { ma, konto, feiertage: feiertageFuerKonto(sd, konto), buero: buero.filter((b) => b && b.maId === ma.id), schulungen: (v.schulungen || []).filter((s) => s && (!txt(s.mitarbeiterId) || txt(s.mitarbeiterId) === txt(ma.id))),
      antraege: antraege.filter((a) => a && antragGehoertZu(a, ma)).map((a) => { const b = { ...a }; delete b.grund; return b; }) };
  },
  async maUnterkunft(ctx) {
    const { unterkunftRepository, UNTERKUNFT_KEY } = await import("../../../unterkunft/repository.js"), l = await unterkunftRepository.liste(), ich = wer(ctx);
    if (!Array.isArray(l) || !gelesen(UNTERKUNFT_KEY)) return null;
    return eigeneUnterkuenfte(l, ich.id).map((u) => ({ id: u.id, name: u.name, adresse: u.adresse, baustelle: u.baustelle, kontakt: u.kontakt, belegungen: (u.belegungen || []).filter((b) => istIch(b, ich)).map((b) => ({ id: b.id, maId: b.maId, name: b.name, von: b.von, bis: b.bis, geloescht: b.geloescht })) })).filter((u) => u.belegungen.length);
  },
  async maFahrten(ctx) {
    const [R, { meineHandFahrten }, { schalterAn }, { berlinTag }] = await Promise.all([import("../../../fahrgemeinschaft/repository.js"), import("../../../fahrgemeinschaft/meineFahrten.js"), import("../../../../lib/schalterKarte.js"), import("../../../../lib/dates.js")]);
    const ich = wer(ctx), heute = berlinTag(new Date()), handAn = schalterAn("fahrgemeinschaft:handfahrten_ma") === true;
    const [l, h] = await Promise.all([R.fahrgemeinschaftenRepository.liste(), handAn ? R.fahrgemeinschaftRepository.liste() : []]); if (!Array.isArray(l) || !gelesen(R.FAHRGN_KEY)) return null;
    const ohneGrund = (o) => Object.fromEntries(Object.entries(o || {}).map(([k, a]) => [k, { maId: (a && a.maId) || k, name: a && a.name }]));   // le motif d'une absage ne sort pas
    const fahrten = eigeneFahrgemeinschaften(l, ich.id, ich.name).filter((f) => f && ["Bestätigt", "Problem"].includes(f.status) && f.datum >= heute && (istIch(f.fahrer, ich) || (f.mitfahrer || []).some((m) => istIch(m, ich)))).map((f) => ({ ...f, absagen: ohneGrund(f.absagen), empfangZurueckgezogen: ohneGrund(f.empfangZurueckgezogen) }));
    return { fahrten, hand: meineHandFahrten(h, { maId: ich.id, name: ich.name }, heute) };
  },
  async maFahrzeug(ctx) {
    const [{ fuhrparkRepository, FUHRPARK_KEY }, { meinFahrzeug }] = await Promise.all([import("../../../fuhrpark/repository.js"), import("../../../fuhrpark/logic.js")]);
    const fp = await fuhrparkRepository.uebersicht(), { id, name } = wer(ctx); if (!fp || !gelesen(FUHRPARK_KEY)) return null;
    const f = (eigenesFahrzeug(meinFahrzeug(fp, id ? { id, name } : name), id) || {}).fahrzeug || null;
    return { fahrzeug: f ? { kennzeichen: f.kennzeichen || "" } : null, fuehrerschein: (fp.fuehrerscheine && fp.fuehrerscheine[id]) || null };
  },
};
