// Z1 · L7 (13.12.2026) — les limites du concept levées sans toucher la paie (fiche docs/schalter/zwilling-grenzen-l7-1213.md).
// AUS (absente, ≠ « an », carte illisible) : le comportement d'hier, à l'octet.
import { schalterAn } from "../../../data/backendFlag.js";

export const GRENZEN_L7_SCHALTER = "zwilling:grenzen_l7_1213";
export function grenzenL7An() {
  try { return schalterAn(GRENZEN_L7_SCHALTER) === true; } catch { return false; }
}
