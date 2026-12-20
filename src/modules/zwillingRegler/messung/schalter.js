// ============================================================
//  MESURE (Z1, 13.12.2026) — clé zwilling:messung_alles_1213 : tout objectif du concept est mesuré (tableau :
//  docs/z1-rapports/mesure-1213.md ; fiche : docs/schalter/zwilling-messung-alles-1213.md).
//  Seul « an » allume ; toute erreur = AUS (l'écran d'hier, au caractère près : rien n'est lu, rien n'est écrit).
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const MESSUNG_SCHALTER = "zwilling:messung_alles_1213";
export const messungAn = () => { try { return schalterAn(MESSUNG_SCHALTER) === true; } catch { return false; } };
