// ============================================================
//  K-ROUGES-77 P7 (21.12.2026) — lib/woche.js et lib/lohn.js VUS PAR LE MODULE NEUTRE lib/schichtKern.js (L9, 7c42b5186a).
//  Pour les bancs qui visent du code NON-paie : sous vitest, la garde de paie (be5b6b196f1 / 9683a976dbf) donne à ce code un
//  bouchon NEUTRE de lib/woche.js et lib/lohn.js (chaque fonction rend undefined) ; le banc mesurait le bouchon.
//  Ici, les Einsätze viennent du VRAI corps extrait (schichtKern.weekEinsaetzeKern, effektiveZelle, schnappschuss, statusWirkung) ;
//  seul ce qui reste dans la paie est INVENTÉ : netMinutes (pause légale publique, ArbZG § 4), sans porte de confirmation ni
//  constat lu (OHNE_PAIE de schichtKern). Ce module n'importe AUCUN fichier de paie. Un banc l'emploie par
//    vi.mock("<…>/woche.js", async (orig) => ({ ...(await orig()), ...(await import("<ce module>")).WOCHE_KERN }))
//    vi.mock("<…>/lohn.js",  async (orig) => ({ ...(await orig()), ...(await import("<ce module>")).LOHN_KERN }))
//  Les noms non fournis restent ceux du bouchon. Aucun seuil ni assertion des bancs touchés.
// ============================================================
import { weekEinsaetzeKern, OHNE_PAIE, effektiveZelle, schnappschuss, statusWirkung } from "../../lib/schichtKern.js";
import { dayDate } from "../../lib/dates.js";
import { namensSchluessel } from "../../lib/format.js";

const minuten = (hm) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || "").trim()); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
/** INVENTÉ : minutes nettes d'un créneau (minuit franchi = jour suivant), moins la pause légale publique (> 6 h : 30 min, > 9 h : 45 min). */
export function netMinutes(von, bis) {
  const a = minuten(von), b = minuten(bis); if (a == null || b == null) return 0;
  let d = b - a; if (d <= 0) d += 24 * 60;
  return Math.max(0, d - (d > 9 * 60 ? 45 : d > 6 * 60 ? 30 : 0));
}
const UMGEBUNG = Object.freeze({ ...OHNE_PAIE, netMinutes });

export const weekEinsaetze = (week) => (week ? weekEinsaetzeKern(week, UMGEBUNG) : []);
export const geplanteSchicht = (e) => !!(e && e.von && e.bis);
export const allEinsaetze = (data) => ((data && data.weeks) || []).flatMap((w) => weekEinsaetze(w).map((e) => ({ ...e, monday: w.monday })));
export function weekAuslastung(week) {
  const m = {};
  for (const e of weekEinsaetze(week)) if (geplanteSchicht(e) && e.wirk && e.wirk.zaehlt) { const k = namensSchluessel(e.name); m[k] = (m[k] || 0) + (Number(e.net) || 0); }
  return m;
}
/** INVENTÉ : les Schichten à venir d'une personne (même clé de nom), début et fin en heure locale, triées. */
export function nextShifts(data, name, now = new Date(), mitAbgesagten = false) {
  const k = namensSchluessel(name), jetzt = now instanceof Date ? now.getTime() : Date.now(), out = [];
  for (const e of allEinsaetze(data)) {
    if (namensSchluessel(e.name) !== k || !geplanteSchicht(e) || (!mitAbgesagten && !(e.wirk && e.wirk.zaehlt))) continue;
    const t = dayDate(e.monday, e.tag); if (!t) continue;
    const [vh, vm] = e.von.split(":").map(Number), [bh, bm] = e.bis.split(":").map(Number);
    const start = new Date(t); start.setHours(vh, vm, 0, 0);
    const end = new Date(t); end.setHours(bh, bm, 0, 0); if (end <= start) end.setDate(end.getDate() + 1);
    if (end.getTime() > jetzt) out.push({ ...e, start, end });
  }
  return out.sort((a, b) => a.start - b.start);
}
const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
/** INVENTÉ : un Kasten vide, de la forme que les bancs et demoData.js écrivent. */
export const emptyBlock = () => ({ addr: "", rechnr: "", titles: Array(7).fill(""), days: Array.from({ length: 7 }, leerTag), pers: [], mat: [] });

export const WOCHE_KERN = { weekEinsaetze, geplanteSchicht, allEinsaetze, weekAuslastung, nextShifts, emptyBlock, effektiveZelle, schnappschuss };
export const LOHN_KERN = { statusWirkung, netMinutes };
