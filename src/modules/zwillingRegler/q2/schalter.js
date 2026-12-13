// ============================================================
//  Z1 · Q2 (13.12.2026) — contre-audit du concept, ch. 5 et 6 : la clé des manques corrigés ici.
//  `zwilling:q2_konzept_1213` — AUS (absente, ≠ « an », carte illisible) : les écrans d'hier, au caractère près.
//  Fiche : docs/schalter/zwilling-q2-konzept-1213.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const Q2_SCHALTER = "zwilling:q2_konzept_1213";
export const q2An = () => { try { return schalterAn(Q2_SCHALTER) === true; } catch { return false; } };
