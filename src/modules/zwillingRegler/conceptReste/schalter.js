// Z1 · lots C16 et C-reste (13.12.2026) — la clé du « reste du concept » Zwilling.
// AUS (absente, ≠ « an », carte illisible) : rien ne change, chaque écran est celui d'hier (banc concept-reste-1213-aus).
import { schalterAn } from "../../../data/backendFlag.js";

export const CONCEPT_RESTE_SCHALTER = "zwilling:concept_reste_1213";
export function conceptResteAn() {
  try { return schalterAn(CONCEPT_RESTE_SCHALTER) === true; } catch { return false; }
}
