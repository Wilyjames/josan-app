// ============================================================
//  Z1 · Q3 (13.12.2026) — le reste du concept, ch. 7 et 8 (organes, raccordements, grands groupes), trouvé par le
//  contre-audit Q3 (docs/z1-rapports/q3-contre-audit-1213.md).
//  `zwilling:q3_konzept_1213` — AUS (absente, ≠ « an », carte illisible) : l'écran d'hier, au caractère près.
//  Fiche : docs/schalter/zwilling-q3-konzept-1213.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const Q3_SCHALTER = "zwilling:q3_konzept_1213";
export const q3An = () => { try { return schalterAn(Q3_SCHALTER) === true; } catch { return false; } };
