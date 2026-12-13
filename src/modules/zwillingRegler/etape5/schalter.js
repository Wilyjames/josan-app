// Z1 · étape 5 (13.12.2026) — la clé de la bande Zwilling sur chaque écran. AUS (absente, ≠ « an », carte illisible) : rien.
import { schalterAn } from "../../../data/backendFlag.js";

export const MODUL_BAND_SCHALTER = "zwilling:modul_band_1213";
export function modulBandAn() {
  try { return schalterAn(MODUL_BAND_SCHALTER) === true; } catch { return false; }
}
