// ============================================================
//  V2 · C2-A54 — LA PORTE des quatre fermetures de l'audit (5.3, A06-5, A06-6, 7.5 n° 2). Clé `concept:v2_audit54_1219`
//  (AUS) : éteinte, chaque entrée rend `null` et rien n'est calculé. Personne n'importe ce fichier dans l'app : clé AUS =
//  l'app identique, à l'octet. Rien n'est écrit, envoyé ni confirmé ; aucune permission n'est créée.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { bindungEinheitlich, relationEinheitlich, relationFuerVertraege, fristStandMitDatum, gleicherUmfang, pruefeBedarfPrioritaet, nachPrioritaet } from "./audit54.js";

export const V2_AUDIT54_SCHALTER = "concept:v2_audit54_1219";
export function v2Audit54An() {
  try { return schalterAn(V2_AUDIT54_SCHALTER) === true; } catch { return false; }
}
const tor = (f) => (...a) => (v2Audit54An() ? f(...a) : null);
export const bindung = tor(bindungEinheitlich);
export const relation = tor(relationEinheitlich);
export const relationVertraege = tor(relationFuerVertraege);
export const frist = tor(fristStandMitDatum);
export const umfang = tor(gleicherUmfang);
export const bedarfPruefen = tor(pruefeBedarfPrioritaet);
export const reihenfolge = tor(nachPrioritaet);
