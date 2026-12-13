// ============================================================
//  Z1 · Q6 (13.12.2026) — contre-audit du concept, ch. 15 à 17 : la clé des manques corrigés hors du Regler premium.
//  `zwilling:q6_konzept_1213` — AUS (absente, ≠ « an », carte illisible) : l'écran d'hier, au caractère près.
//  Fiche : docs/schalter/zwilling-q6-konzept-1213.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const Q6_SCHALTER = "zwilling:q6_konzept_1213";
export const q6An = () => { try { return schalterAn(Q6_SCHALTER) === true; } catch { return false; } };
