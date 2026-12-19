// ============================================================
//  V2 · C2-FAISABLE — LA PORTE du moteur de la demande (concept 7.1, 7.2, 7.5). Clé `concept:v2_faisable_1219`, livrée
//  AUS : éteinte, chaque entrée rend `null` et rien n'est calculé. Aucun écran n'importe anfrage.js ; un seul passe par
//  cette porte (choix/choixWelt.js, concept 7.5, exception nommée du banc faisable-1219) : clé AUS = l'app identique, à l'octet.
//  Tout est calculé sur copie : rien n'est écrit, envoyé ni réservé.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { machbarkeitAnfrage, gewissheit, anfragePruefen } from "./anfrage.js";

/** Les mots des trois niveaux (7.5) : une constante, rien n'est calculé. */
export { STUFE_TEXT } from "./anfrage.js";

export const V2_FAISABLE_SCHALTER = "concept:v2_faisable_1219";
export function v2FaisableAn() {
  try { return schalterAn(V2_FAISABLE_SCHALTER) === true; } catch { return false; }
}
const tor = (f) => (...a) => (v2FaisableAn() ? f(...a) : null);
export const anfrage = tor(machbarkeitAnfrage);
export const anfrageGewissheit = tor(gewissheit);
export const anfrageKontrolle = tor(anfragePruefen);
