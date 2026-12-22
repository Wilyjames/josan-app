// ============================================================
//  PLAN 1222 · HAND — LE JOURNAL DES DÉCISIONS et l'EFFET RÉEL (exigences T8 et T7) : lu dans le Verlauf de l'app, rien d'autre.
//  Chaque « Übernehmen » y laisse une ligne avec la mesure de la minute (heures perdues, maillons) ; l'effet = la même mesure
//  aujourd'hui, pour la MÊME semaine seulement. Une corrélation n'est pas une cause : la phrase le dit.
// ============================================================
import { txt } from "./form.js";
import { HANDGRIFFE } from "./katalog.js";

export const TAGEBUCH_AKTIONEN = Object.freeze(["szenario_uebernommen", "szenario_zurueckgenommen", "planspiel_geste", "planspiel_geste_zurueck"]);
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);

let MESSUNG = null;
/** La mesure de l'état commun (stunde/) : jamais le maillon 6 (paie). null : pas lu. */
export function messungAus(stand) {
  const v = stand && stand.summe ? zahl(stand.summe.verlust) : null;
  if (v == null || !txt(stand.kw)) return null;
  return { kw: stand.kw, verlust: v, glieder: (stand.glieder || []).filter((g) => g && g.nr !== 6 && zahl((g.messung || {}).ist) != null).map((g) => ({ nr: g.nr, ist: g.messung.ist })) };
}
export function messungMerken(stand) { MESSUNG = messungAus(stand); }
export const messungJetzt = () => MESSUNG;

const std = (x) => `${(Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, "").replace(".", ",")} Std.`;
/** L'effet mesuré d'une entrée : { art: "besser"|"gleich"|"schlechter"|null, satz }. */
export function wirkung(e, jetzt = MESSUNG) {
  const d = (e && e.details) || {}, m = d.messung, erw = zahl(d.erwartetStunden), vor = erw == null ? "" : ` Erwartet waren ${std(Math.abs(erw))} ${erw >= 0 ? "weniger" : "mehr"}.`;
  if (!m || zahl(m.verlust) == null) return { art: null, satz: `Wirkung nicht gemessen: der Stand von damals ist nicht gelesen.${vor}` };
  if (!jetzt) return { art: null, satz: `Wirkung: der Stand von jetzt ist nicht gelesen.${vor}` };
  if (jetzt.kw !== m.kw) return { art: null, satz: `Wirkung nicht vergleichbar: damals ${m.kw}, jetzt ${jetzt.kw}.${vor}` };
  const x = Math.round((m.verlust - jetzt.verlust) * 10) / 10;
  if (!x) return { art: "gleich", satz: `Verlorene Stunden: unverändert ${std(jetzt.verlust)}.${vor}` };
  return { art: x > 0 ? "besser" : "schlechter", satz: `Verlorene Stunden: ${std(m.verlust)} → ${std(jetzt.verlust)}, also ${std(Math.abs(x))} ${x > 0 ? "weniger" : "mehr"}. Auch anderes kann seitdem gewirkt haben.${vor}` };
}
const TITEL = Object.fromEntries(HANDGRIFFE.map((h) => [h.art, h.titel]));
const AUSGANG = { ganz: ["ok", "übernommen"], teilweise: ["spaet", "nur teilweise"], nichts: ["blockiert", "nichts geändert"], zurueck: ["neutral", "zurückgenommen"] };
/** Pur : les lignes du Verlauf → le journal, le plus récent d'abord. `null` (pas lu) reste null. */
export function tagebuchAus(eintraege, jetzt = MESSUNG) {
  if (!Array.isArray(eintraege)) return null;
  return eintraege.filter((e) => e && TAGEBUCH_AKTIONEN.includes(e.aktion)).sort((a, b) => String(b.ts).localeCompare(String(a.ts))).map((e) => {
    const s = ((e.details || {}).schritte || []), rueck = /zurueck/.test(e.aktion), [zustand, wort] = AUSGANG[e.nachher] || ["ungelesen", "nicht gelesen"];
    const n = new Map(); for (const x of s) { const t = TITEL[x.art] || "Unbekannter Schritt"; n.set(t, (n.get(t) || 0) + 1); }
    return { id: e.id, ts: e.ts, wer: txt(e.akteur) || "nicht gelesen", titel: /szenario/.test(e.aktion) ? txt((e.details || {}).titel) || "Probe übernommen" : [...n.keys()].join(", ") || "Geste", zustand, wort: rueck && e.nachher !== "zurueck" ? "teilweise zurückgenommen" : wort,
      schritte: [...n].map(([t, k]) => (k > 1 ? `${k} × ${t}` : t)).join(", "), wirkung: rueck ? null : wirkung(e, jetzt) };
  });
}
