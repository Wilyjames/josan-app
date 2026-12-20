// ============================================================
//  V2 · C2-AUDIT-11 — LA PORTE des corrections du chapitre 11. Clé `concept:v2_audit11_1219` (AUS) : éteinte, chaque
//  entrée rend `null` et rien n'est calculé. Personne n'importe ce fichier dans l'app : clé AUS = l'app identique, à
//  l'octet. Rien n'est écrit, envoyé ni confirmé ; aucune permission n'est créée.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { rechteAbgleich, pilotSicht, abwesendeKonten, kapazitaetAusPlagen, ersteRisikoFrist, PROFILE_11, GRENZE_MIN_TAG } from "./arbeit11.js";

export const V2_AUDIT11_SCHALTER = "concept:v2_audit11_1219";
export function v2Audit11An() {
  try { return schalterAn(V2_AUDIT11_SCHALTER) === true; } catch { return false; }
}
export { PROFILE_11, GRENZE_MIN_TAG };
const tor = (f) => (...a) => (v2Audit11An() ? f(...a) : null);
export const rechte = tor(rechteAbgleich);
export const pilot = tor(pilotSicht);
export const kontenAbwesend = tor(abwesendeKonten);
export const kapazitaet = tor(kapazitaetAusPlagen);
export const risikoFrist = tor(ersteRisikoFrist);
