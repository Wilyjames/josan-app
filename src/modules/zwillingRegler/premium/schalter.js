// Z1 · D1 (13.12.2026) — « Zwilling premium überall » : la clé. AUS (absente, ≠ « an », carte illisible) : le rendu d'hier.
import { schalterAn } from "../../../data/backendFlag.js";

export const PREMIUM_SCHALTER = "zwilling:premium_ueberall_1213";
export function premiumUeberallAn() {
  try { return schalterAn(PREMIUM_SCHALTER) === true; } catch { return false; }
}
