// ============================================================
//  V2 · MESSEN (compte 2, fenêtre C2-NUTZEN, lot 14, 19.12.2026) — concept §18.6 « Mesurer l'intérêt pour Josan ».
//  Clé concept:v2_messen_1219, livrée AUS (fiche docs/schalter/concept-v2-messen-1219.md, Empfehlung: an).
//  Les moteurs de messen/ sont PURS et ne lisent aucune clé ; un lecteur ou un écran qui voudra s'en servir passe par
//  v2MessenAn(). Clé AUS (absente, ou autre chose que « an ») → personne ne les appelle : app identique à l'octet.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_MESSEN = "concept:v2_messen_1219";
export const v2MessenAn = () => { try { return schalterAn(V2_MESSEN) === true; } catch { return false; } };
