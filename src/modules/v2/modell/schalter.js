// ============================================================
//  V2 · MODELL (fenêtre V2, Lot F, 18.12.2026) — la clé du modèle complété : concept:v2_modell_1218, livrée AUS.
//  Les moteurs de modell/ sont PURS et ne lisent aucune clé ; un lecteur ou un écran qui voudra s'en servir passe par
//  v2ModellAn(). Clé AUS (ou absente, ou autre chose que « an ») → personne ne les appelle : app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-modell-1218.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_MODELL = "concept:v2_modell_1218";
export const v2ModellAn = () => { try { return schalterAn(V2_MODELL) === true; } catch { return false; } };
