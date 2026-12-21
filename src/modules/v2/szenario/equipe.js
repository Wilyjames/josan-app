// ============================================================
//  V2 · C2-EQUIPE (lot 3, compte 2) — LA PORTE du chiffrage du nouveau chantier (concept 7.7). Clé
//  `concept:v2_equipe_1219` (AUS) : éteinte, chaque entrée rend `null` et rien n'est calculé. Fichier voisin :
//  `index.js` (scénario) n'est pas touché ; personne n'importe ce fichier dans l'app : clé AUS = l'app identique.
// ============================================================
import { v2EquipeAn, V2_EQUIPE_SCHALTER } from "../personal/equipeSchalter.js";
import { aenderungBeziffern as beziffern, annahmenAB as annahmen } from "./aenderung.js";
import { repliAn } from "../repli/schalter.js"; import { aenderungOhneQuelle, annahmenOhneQuelle } from "../repli/texte.js";

export { V2_EQUIPE_SCHALTER };
const tor = (f) => (...a) => (v2EquipeAn() ? f(...a) : null);
export const aenderungBeziffern = tor((...a) => { const r = beziffern(...a); return repliAn() ? aenderungOhneQuelle(r, a[0]) : r; });   // I164 §7.7 (fix:v2_constats_repli_1219 ; AUS : la sortie d'hier)
export const annahmenAB = tor((...a) => { const r = annahmen(...a); return repliAn() ? annahmenOhneQuelle(r) : r; });   // I164b §7.7 : source personnel non lue → « nicht gemessen », jamais « 0 Std. bereit » (AUS : la sortie d'hier)
