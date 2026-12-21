// ============================================================
//  V2 · C2-AUDIT-07 (compte 2) — LA PORTE de l'effet d'une réponse (concept 7.4, 7.6) : clé `concept:v2_antwort_1219`,
//  livrée AUS. Éteinte (sans carte, carte illisible, toute valeur ≠ « an ») : l'entrée rend `null`, rien n'est calculé.
//  Fichier voisin : `index.js` (personal, aktiviert) n'est pas touché ; aucun écran n'importe ce fichier ni
//  antwortWirkung.js : clé AUS = l'app identique, à l'octet. Fiche : docs/schalter/concept-v2-antwort-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { antwortWirkung } from "./antwortWirkung.js";
import { repliAn } from "../repli/schalter.js"; import { antwortOhneQuelle } from "../repli/texte.js";

export const V2_ANTWORT_SCHALTER = "concept:v2_antwort_1219";
export function v2AntwortAn() {
  try { return schalterAn(V2_ANTWORT_SCHALTER) === true; } catch { return false; }
}
export const antwortPruefen = (...a) => (v2AntwortAn() ? (repliAn() ? antwortOhneQuelle(antwortWirkung(...a), a[0]) : antwortWirkung(...a)) : null);   // I164 réserve g (fix:v2_constats_repli_1219 ; AUS : la sortie d'hier)
