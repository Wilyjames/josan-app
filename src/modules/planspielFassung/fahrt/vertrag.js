// ============================================================
//  PLANSPIEL-FASSUNG · FAHRT (C2-SIM-FREI, L15, 23.12.2026) — LE MESSAGE « Passen die Vorschläge noch? » (page → app) et sa réponse. PUR.
//  Rien de neuf n'est calculé : c'est `fahrtTage` et `fahrtRechnen` de planspiel1215/host/fahrtAnalyse1222.js, sous LA MÊME clé
//  (planspiel:fahrt_analyse_1222) et le même droit (vue « fahrgemeinschaft »). Rien n'est écrit.
//    page → app : { kanal, v: 1, art: "fahrt", ruf, tag?: "JJJJ-MM-TT", ohne?: { [ort]: [id] }, neu?: true }
//    app → page : { kanal, v: 1, art: "fahrt-antwort", ruf, stand: "ok"|"ungelesen"|"abgelehnt", satz?, um, pfad, tage: [iso], tag, orte: [ORT] }
//      ORT : { ort, stand, satz, letzte, alt, neu, probe, fahrer: [{ id, name }], ohne: [id], einzeln, gruppen, schonUnterwegs, bestaetigt }
//  AN_MARKE = "1" dans sessionStorage : l'app écoute ; sans elle la page dit où cela se trouve et ne demande rien.
// ============================================================
import { KANAL, VERSION } from "../geste/vertrag.js";
import { fahrtRechnen, fahrtTage, fahrtSatz } from "../../planspiel1215/host/fahrtAnalyse1222.js";
import { pfad } from "../direkt/gesten/tabelle.js";
export const AN_MARKE = "josan-planspiel-fahrt-an";
const text = (v, n) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Relu champ par champ. → { ruf, tag, ohne, neu } | null (pas pour nous, ou illisible : aucune réponse) */
export function frageLesen(m) {
  if (!m || typeof m !== "object" || m.kanal !== KANAL || m.art !== "fahrt" || m.v !== VERSION || !text(m.ruf, 80)) return null;
  const o = m.ohne && typeof m.ohne === "object" && !Array.isArray(m.ohne) ? m.ohne : {}, ohne = new Map();
  for (const k of Object.keys(o).slice(0, 60)) if (Array.isArray(o[k])) ohne.set(k, o[k].slice(0, 40).map((x) => text(x, 120)).filter(Boolean));
  return { ruf: text(m.ruf, 80), tag: /^\d{4}-\d{2}-\d{2}$/.test(m.tag) ? m.tag : null, ohne, neu: m.neu === true };
}

/** La réponse à partir des données lues (fahrtLesen) : un jour, chaque Baustelle, et l'essai « … fährt nicht » s'il y en a un. */
export function antwortBauen(frage, d, { heute, um }) {
  const kopf = { kanal: KANAL, v: VERSION, art: "fahrt-antwort", ruf: frage.ruf, um };
  if (!d || !Array.isArray(d.fehlt) || d.fehlt.length) return { ...kopf, stand: "ungelesen", satz: `Nicht gelesen: ${(d && Array.isArray(d.fehlt) && d.fehlt.join(", ")) || "Fahrgemeinschaft"}.` };
  const t = fahrtTage(d, heute), wahl = t.tage.find((x) => x.tag === frage.tag) || t.tage.find((x) => x.tag === t.start) || null;
  const autos = (l) => l.map((a) => ({ wagen: a.kennzeichen || (a.privat ? "Privates Auto" : "Auto"), plaetze: a.plaetze || 0, fahrer: a.fahrer.name, mit: a.mitfahrer.map((m) => m.name) }));
  const orte = !wahl ? [] : wahl.orte.map((ort) => {
    const b = fahrtRechnen(d, wahl.tag, ort, { regeln: d.regeln }), ohne = frage.ohne.get(ort) || [], p = ohne.length ? fahrtRechnen(d, wahl.tag, ort, { regeln: d.regeln, ohneFahrer: ohne }) : null, z = p || b;
    const fahrer = [...new Map([...b.neu, ...z.neu].filter((a) => a.fahrer.id).map((a) => [a.fahrer.id, { id: a.fahrer.id, name: a.fahrer.name }])).values()];
    return { ort, stand: b.stand, satz: fahrtSatz(b), letzte: b.letzte, versorgt: b.versorgt, alt: autos(b.alt), neu: autos(b.neu), probe: p ? autos(p.neu) : null, fahrer, ohne, einzeln: z.einzeln, gruppen: z.gruppen, schonUnterwegs: b.schonUnterwegs, bestaetigt: b.bestaetigt };
  });
  return { ...kopf, stand: "ok", pfad: pfad("fahrgemeinschaft"), tage: t.tage.map((x) => x.tag), tag: wahl && wahl.tag, orte };
}
