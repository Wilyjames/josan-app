// ============================================================
//  T40 voie (B) · étape 4 (PROPOSITION M2.t-serveur, 12.11.2026, verdict chef-lib-a 0wqo) — L'ACTEUR, LU SANS
//  LE JOURNAL. datevPersonalnr.js (dans le graphe de la règle) lisait verlauf.verlaufAkteur(), et verlauf.js tire
//  le magasin et react-query. verlauf.js pose ici son lecteur (`() => AKTEUR`) à son chargement : dans l'app,
//  même acteur, même instant. Hors de l'app (edge, banc sans verlauf) : aucun acteur (null), comme avant tout
//  setVerlaufAkteur. AUCUN import.
// ============================================================
let leser = null;

/** Pose le lecteur : `() => acteur | null`. `null` le retire. */
export function akteurLeserSetzen(fn) { leser = typeof fn === "function" ? fn : null; }

/** Même contrat que verlauf.verlaufAkteur : l'acteur courant, ou null. */
export function verlaufAkteur() {
  if (!leser) return null;
  try { return leser() ?? null; } catch { return null; }
}
