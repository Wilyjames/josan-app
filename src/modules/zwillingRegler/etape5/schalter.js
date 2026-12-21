// Z1 · étape 5 (13.12.2026) — la clé de la bande Zwilling sur chaque écran. AUS (absente, ≠ « an », carte illisible) : rien.
import { schalterAn } from "../../../data/backendFlag.js";

export const MODUL_BAND_SCHALTER = "zwilling:modul_band_1213";
export function modulBandAn() {
  try { return schalterAn(MODUL_BAND_SCHALTER) === true; } catch { return false; }
}

// Z1 · Konzept Zeile 201 (13.12.2026) — « Was wäre wenn? » inline sur chaque écran à bande (wasWaereJeAnsicht.js). AUS : la bande d'hier.
export const WAS_WAERE_SCHALTER = "zwilling:was_waere_ueberall_1213";
export function wasWaereUeberallAn() {
  try { return schalterAn(WAS_WAERE_SCHALTER) === true; } catch { return false; }
}
