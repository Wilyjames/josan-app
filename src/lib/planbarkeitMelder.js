// ============================================================
//  T40 voie (B) · étape 4 (PROPOSITION M2.t-serveur, 12.11.2026) — LE TÉMOIN DE PLANIFIABILITÉ, INJECTÉ.
//  planungsAssistent.js signalait « tous bloqués » par sentinelle.meldePlanbarkeit, qui écrit au magasin :
//  la règle (qui importe planungsAssistent) tirait donc storage.js. sentinelle.js pose ici son témoin à son
//  chargement (main.jsx l'importe au démarrage) ; hors de l'app (edge, banc) personne ne le pose et le
//  signalement est muet. AUCUN import.
// ============================================================
let melder = null;

/** Pose le témoin : `({ gesperrt, gesamt, quelle }) => void`. `null` le retire. */
export function planbarkeitMelderSetzen(fn) { melder = typeof fn === "function" ? fn : null; }

/** Même signature que sentinelle.meldePlanbarkeit ; ne lève jamais. */
export function meldePlanbarkeit(lage) {
  if (!melder) return;
  try { melder(lage); } catch { /* un témoin ne casse jamais la planification */ }
}
