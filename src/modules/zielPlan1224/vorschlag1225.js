// ============================================================
//  ZIEL → PLAN · zielPlan1224/vorschlag1225.js (ZWILLING-SMART-4, 25.12.2026) — ordre du Chef, 13:18 : « Seul le Einsatzleiter peut planifier. »
//  Qui a le droit d'écrire le plan sans être l'Einsatzleitung (planungNur1225.js) choisit encore son plan, mais il part comme TÂCHE à
//  l'Einsatzleitung : chantier, semaine, heures, et qui est prévu chaque jour. Le Wochenplan ne change pas. Rückgängig tant que personne n'y travaille.
//  La porte est celle de la Koordination (la même que l'écran « Aufgaben » et la carte du Zwilling), chargée au premier appel.
// ============================================================
import { berlinTag, berlinTagPlus } from "../../lib/dates.js";

const txt = (v) => (v == null ? "" : String(v)).trim(), DINGE = Object.freeze(["ziel-plan"]);

/** Le plan choisi (`auftragAus`, ok) → la tâche. PUR. `anzahl`, `kw` : pour que l'Einsatzleitung refasse le calcul avec la même phrase. */
export function vorschlagAus(a, { anzahl = null, kw = null, jetzt = new Date() } = {}) {
  const g = new Map(a.zeilen), tage = txt(g.get("Tage")).split(", ");
  const team = a.args.tage.map((d, i) => { const l = a.args.zeilen.map((z) => z.perDay[d] && `${z.perDay[d].name || "offen"} (${z.funktion})`).filter(Boolean); return `${tage[i]}: ${l.join(", ")}`; });
  return { an: "einsatzleiter", titel: `Vorschlag prüfen: ${a.args.baustelle}, ${g.get("Woche")}, Plan ${a.args.plan}`, bis: berlinTagPlus(berlinTag(jetzt), 1),
    notiz: [`${a.args.baustelle}, ${g.get("Woche")}, ${g.get("Uhrzeit")}`, ...team, ...(a.args.adresse ? [`Adresse: ${a.args.adresse}`] : []), "Noch nicht im Wochenplan.", ...(anzahl && kw ? [`Neu rechnen: sag Wily „${/^baustelle/iu.test(a.args.baustelle) ? "" : "Baustelle "}${a.args.baustelle}, ${anzahl} Leute, KW ${kw}“.`] : [])].join("\n") };
}

const haus = async () => (await import("../koordination/repository.js")).koordinationRepository;
/** Les deux gestes de la page. `gegeben` : ce qui est déjà parti, pour ne pas le proposer deux fois quand on change de carte. */
export function vorschlagTueren(drole, { repo = haus, zurueck = async (id, wer) => (await import("../../lib/zwilling/loesen/u-aufgabe-tueren.js")).TUEREN.aufgabeZurueck({ id, dinge: DINGE }, wer), uhr = () => new Date() } = {}) {
  const gegeben = new Map();
  return { gegeben,
    geben: async (v) => {
      try {
        const t = await (await repo()).todoSpeichern({ titel: v.titel, beschreibung: v.notiz, besitzerRolle: v.an, deadline: v.bis, prioritaet: "wichtig", quelle: "zugewiesen", zugewiesenVon: drole, gesetztVon: drole });
        if (!t || !t.id) return { ok: false, text: "Der Vorschlag wurde nicht gesendet." };
        const x = { ok: true, id: t.id, text: `Vorgeschlagen. Die Einsatzleitung hat eine Aufgabe bis morgen.${t.glockeFehler ? " Sie ist noch nicht benachrichtigt." : ""}` }; gegeben.set(v.notiz + v.titel, x); return x;
      } catch { return { ok: false, text: "Der Vorschlag wurde nicht gesendet." }; }
    },
    zurueck: async (v) => {
      const x = gegeben.get(v.notiz + v.titel); if (!x) return { ok: false, text: "Es wurde nichts zurückgenommen." };
      try { const r = await zurueck(x.id, { drole, jetzt: uhr() }); if (!r || !(r.getan || []).length) return { ok: false, text: (r && r.text) || "Es wurde nichts zurückgenommen." }; gegeben.delete(v.notiz + v.titel); return { ok: true }; } catch { return { ok: false, text: "Es wurde nichts zurückgenommen." }; }
    } };
}
export const vorschlagDa = (tueren, v) => tueren.gegeben.get(v.notiz + v.titel) || null;
