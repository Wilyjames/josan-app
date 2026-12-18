// ============================================================
//  PLANSPIEL-3 · F43 (relecture compte 2, B3) : un Ablauf d'ABSENCE ne dit jamais son motif. Le nom du modèle, son id et le titre
//  du pas (« Krankmeldung bestätigen », d1_abwesenheit_au_mahnung, d4_arbeitsunfall_melden …) disent le motif : à côté du nom
//  d'une personne, seulement « Abwesenheit ». Même garde que lesen/zentrale.js (ABWESENHEIT, « Schritt einer Abwesenheit »).
//  Pur : aucune donnée importée. Quand la garde commune de PLANSPIEL-2 sera dans _innen.js, ce fichier s'y rangera.
// ============================================================
const MOTIF = /abwesen|krank|urlaub|arbeitsunf/i;
const AU = /\bAU\b/;

/** Vrai si l'un des textes (id du modèle, nom, titre du pas) trahit un Ablauf d'absence. */
export function istAbwesenheitsAblauf(...texte) {
  const t = texte.map((x) => (x == null ? "" : String(x))).join(" ");
  return MOTIF.test(t) || AU.test(t);
}

export const ABWESENHEIT_NAME = "Abwesenheit";
export const ABWESENHEIT_SCHRITT = "Schritt einer Abwesenheit";
