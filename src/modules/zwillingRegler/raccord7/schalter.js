// Z1 · raccordement 7 (13.12.2026) — « une seule voix » : la clé. AUS (absente, ≠ « an », carte illisible) : rien.
import { schalterAn } from "../../../data/backendFlag.js";

export const RACCORD7_SCHALTER = "zwilling:raccord_7_1213";
export function raccord7An() {
  try { return schalterAn(RACCORD7_SCHALTER) === true; } catch { return false; }
}
