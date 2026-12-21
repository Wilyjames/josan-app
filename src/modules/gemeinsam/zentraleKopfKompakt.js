// ============================================================
//  17.11.2026 · HF8 (M6.DIAG) — L'EN-TÊTE « RESSORT » DES ZENTRALEN, COMPACT.
//  Le kopf de ui:zentrale_kopf était une bande sombre pleine largeur qui
//  coupait l'écran en deux. Sous ui:zentrale_kopf_kompakt (STANDARD AUS),
//  il devient une ligne en haut, avant la recherche : « RESSORT · Titel ·
//  Satz … Zahl Label », sans fond ni bande.
//  AUS : aucun attribut, le rendu du gel à l'octet.
//  La clé seule n'allume rien : sans ui:zentrale_kopf, pas d'en-tête du tout.
//  Banc : src/__tests__/hf8/hf8-zentrale-kopf-kompakt.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ZENTRALE_KOPF_KOMPAKT = "ui:zentrale_kopf_kompakt";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function zentraleKopfKompaktAn() {
  try { return schalterAn(ZENTRALE_KOPF_KOMPAKT) === true; } catch { return false; }
}
