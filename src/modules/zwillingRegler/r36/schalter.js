// Z1 · raccordements 3 et 6 (13.12.2026) — la clé. AUS (absente, ≠ « an », carte illisible) : rien rendu, rien lu.
// Fiche : docs/schalter/zwilling-raccord-36-1213.md
import { schalterAn } from "../../../data/backendFlag.js";

export const R36_SCHALTER = "zwilling:raccord_36_1213";
export function r36An() {
  try { return schalterAn(R36_SCHALTER) === true; } catch { return false; }
}
