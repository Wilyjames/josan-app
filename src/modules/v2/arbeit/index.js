// ============================================================
//  V2 · C2-EQUIPES — LA PORTE DU LOT « Arbeit der 15 Profile ». Clé `concept:v2_arbeit_1219` (AUS) : éteinte, chaque
//  entrée rend `null` et rien n'est calculé. Personne n'importe ce fichier dans l'app : clé AUS = l'app identique, à
//  l'octet. Rien n'est écrit, envoyé ni confirmé ; aucune permission n'est créée.
// ============================================================
import { v2ArbeitAn, V2_ARBEIT_SCHALTER } from "./schalter.js";
import { PROFILE_15, PROFIL_IDS, profilArbeit, alleProfile } from "./profile15.js";

export { V2_ARBEIT_SCHALTER, PROFILE_15, PROFIL_IDS };
const tor = (f) => (...a) => (v2ArbeitAn() ? f(...a) : null);
export const profil = tor(profilArbeit);
export const alle = tor(alleProfile);
