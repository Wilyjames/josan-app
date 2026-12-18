// ============================================================
//  V2 · MODELL · chiffresSchalter.js (compte 2, fenêtre C2-CHIFFRES, lot 1, 19.12.2026) — la clé de « la vérité des
//  chiffres » complétée (concept 6.2, 6.3, 6.4, 6.7) : concept:v2_chiffres_1219, livrée AUS, Empfehlung: an.
//  Les moteurs achsen62.js, tafel64.js et distinkt67.js sont PURS et ne lisent aucune clé ; un lecteur ou un écran qui voudra
//  s'en servir passe par v2ChiffresAn(). Clé AUS (ou absente, ou autre chose que « an ») → personne ne les appelle :
//  app identique à l'octet. Fiche : docs/schalter/concept-v2-chiffres-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_CHIFFRES = "concept:v2_chiffres_1219";
export const v2ChiffresAn = () => { try { return schalterAn(V2_CHIFFRES) === true; } catch { return false; } };
