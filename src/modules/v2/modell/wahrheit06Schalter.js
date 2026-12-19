// ============================================================
//  V2 · MODELL · wahrheit06Schalter.js (compte 2, fenêtre C2-AUDIT-06, 19.12.2026) — la clé des corrections de l'audit
//  du chapitre 06 : concept:v2_wahrheit06_1219, livrée AUS, Empfehlung: an. wahrheit06.js est PUR et ne la lit pas ;
//  un lecteur ou un écran qui voudra s'en servir passe par v2Wahrheit06An(). Clé AUS → personne ne l'appelle : app
//  identique à l'octet. Fiche : docs/schalter/concept-v2-wahrheit06-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_WAHRHEIT06 = "concept:v2_wahrheit06_1219";
export const v2Wahrheit06An = () => { try { return schalterAn(V2_WAHRHEIT06) === true; } catch { return false; } };
