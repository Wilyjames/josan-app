// ============================================================
//  V2 · C2-EQUIPE (lot 3, compte 2) — LA PORTE du chiffrage du nouveau chantier (concept 7.7). Clé
//  `concept:v2_equipe_1219` (AUS) : éteinte, chaque entrée rend `null` et rien n'est calculé. Fichier voisin :
//  `index.js` (scénario) n'est pas touché ; personne n'importe ce fichier dans l'app : clé AUS = l'app identique.
// ============================================================
import { v2EquipeAn, V2_EQUIPE_SCHALTER } from "../personal/equipeSchalter.js";
import { aenderungBeziffern as beziffern, annahmenAB as annahmen } from "./aenderung.js";

export { V2_EQUIPE_SCHALTER };
const tor = (f) => (...a) => (v2EquipeAn() ? f(...a) : null);
export const aenderungBeziffern = tor(beziffern);
export const annahmenAB = tor(annahmen);
