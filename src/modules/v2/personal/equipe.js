// ============================================================
//  V2 · C2-EQUIPE (lot 3, compte 2) — LA PORTE de la preuve d'équipe (concept 7.6). Clé `concept:v2_equipe_1219`
//  (AUS) : éteinte, l'entrée rend `null` et rien n'est calculé. Fichier voisin : `index.js` (personal, aktiviert)
//  n'est pas touché ; personne n'importe ce fichier dans l'app : clé AUS = l'app identique, à l'octet.
// ============================================================
import { v2EquipeAn, V2_EQUIPE_SCHALTER } from "./equipeSchalter.js";
import { teamNachweis } from "./teamNachweis.js";
import { repliAn } from "../repli/schalter.js"; import { teamOhneQuelle } from "../repli/texte.js";

export { V2_EQUIPE_SCHALTER };
export const teamPruefen = (...a) => (v2EquipeAn() ? (repliAn() ? teamOhneQuelle(teamNachweis(...a), a[0]) : teamNachweis(...a)) : null);   // I164 §7.7 (fix:v2_constats_repli_1219 ; AUS : la sortie d'hier)
