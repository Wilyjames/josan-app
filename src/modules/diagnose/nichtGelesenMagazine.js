// ============================================================
//  17.11.2026 · T44 K2 (M6.DIAG) — LES MAGASINS NON RELUS DU WERKSRESET RESTENT À L'ÉCRAN.
//  werksReset ne réécrit pas un magasin mixte dont la relecture n'est pas sûre
//  et le nomme dans son retour (`nichtGelesen`, demo/global.js ; H3 tour 5/6).
//  DiagnoseView ne le disait que par un toast, qui s'efface. Sous
//  `diagnose:nicht_gelesen_magazine` (STANDARD AUS), une ligne d'alerte reste
//  sous le bouton, avec le texte de la maison (werksResetNichtGelesenText),
//  jusqu'au Werksreset suivant. AUS : rien (le toast seul, comme au gel).
//  Banc : src/__tests__/t44-k2/k2-diagnose-zeigt-nicht-gelesene.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { werksResetNichtGelesenText } from "../demo/werksResetSicher.js";

export const NICHT_GELESEN_MAGAZINE = "diagnose:nicht_gelesen_magazine";

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function nichtGelesenMagazineAn() {
  try { return schalterAn(NICHT_GELESEN_MAGAZINE) === true; } catch { return false; }
}

/** { text, magazine } pour un retour de werksReset qui nomme des magasins non relus ; sinon null (et toujours null sous AUS). */
export function nichtGelesenHinweis(r) {
  if (!nichtGelesenMagazineAn()) return null;
  const magazine = r && Array.isArray(r.nichtGelesen) ? r.nichtGelesen.filter(Boolean).map(String) : [];
  const text = magazine.length ? werksResetNichtGelesenText(r) : "";
  return text ? { text, magazine } : null;
}
