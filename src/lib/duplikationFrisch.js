// ============================================================
//  EXT-26 · 28.10.2026 — HOTFIX 3.5.4.1 « DUPLIZIEREN » · LA SEMAINE
//  EST-ELLE ENCORE CELLE QUE L'ÉCRAN MONTRE ?
//
//  `dupB` (App.jsx) décide « daneben » / « ans Ende » sur la semaine de
//  l'écran, puis décale les magasins à clé de position (state:ln,
//  durchfuehrung, fotos, contrôles, chat, conf2 …) relativement à CETTE
//  semaine. Si un autre poste a inséré, supprimé ou déplacé un Kasten
//  entre-temps, l'écran est périmé : le décalage tomberait à côté et un LN
//  pendrait au Kasten voisin (Koordinator #20 6477538263, cas ③).
//
//  La règle : la suite des Kästen (leurs identités `sid`) de l'écran doit
//  être celle du magasin, AVANT la question et APRÈS la réponse. Sinon la
//  duplication n'a pas lieu et la personne le lit — jamais un geste
//  silencieusement autre. Une semaine que le magasin ne porte pas encore
//  (`null`) n'a rien à contredire. Une lecture tombée : on ne sait pas →
//  pas de duplication (le doute ne déplace rien).
// ============================================================
import { planungRepository } from "../data/repositories/planung.js";

export const DUPLIZIEREN_VERALTET = "Die Woche wurde inzwischen geändert (anderes Gerät oder noch nicht gespeichert) — bitte kurz warten bzw. neu laden und erneut duplizieren. Es wurde nichts dupliziert.";

/** L'identité de chaque Kasten : ses `sid` de jour (F1), à défaut ses titres. */
export function kastenKennungen(week) {
  return ((week && week.blocks) || []).map((b) => {
    const sids = ((b && b.days) || []).map((d) => (d && d.sid) || "").join(",");
    return sids.replace(/,/g, "") ? sids : "t:" + JSON.stringify((b && b.titles) || []);
  });
}

export async function wocheNochFrisch(week, { lesen = (tag) => planungRepository.readWeek(tag, { basis: false }) } = {}) {
  if (!week || !week.tag) return true;
  let server;
  try { server = await lesen(week.tag); } catch { return false; }
  if (!server) return true;
  return JSON.stringify(kastenKennungen(server)) === JSON.stringify(kastenKennungen(week));
}
