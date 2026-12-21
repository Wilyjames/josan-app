// ============================================================
//  V2 · R-B — LA PORTE DU LOT PERSONNEL. Clé `concept:v2_personal_1216` (AUS) : éteinte, chaque entrée rend `null`
//  et rien n'est calculé. AUCUNE UI : les écrans attendent la maquette validée (R-D). Personne n'importe encore ce
//  fichier dans l'app : clé AUS = l'app identique, à l'octet.
// ============================================================
import { v2PersonalAn, V2_PERSONAL_SCHALTER } from "./schalter.js";
import { personalPruefen } from "./motor.js";
import { koennenTeilen, mitVerstaerkung, termineTesten, FRAGE_TEILEN } from "./fragen.js";

export { V2_PERSONAL_SCHALTER, FRAGE_TEILEN };
const tor = (f) => (...a) => (v2PersonalAn() ? f(...a) : null);
export const personalLage = tor(personalPruefen);
export const teilenPruefen = tor(koennenTeilen);
export const verstaerkungTesten = tor(mitVerstaerkung);
export const neueBaustelleTesten = tor(termineTesten);
