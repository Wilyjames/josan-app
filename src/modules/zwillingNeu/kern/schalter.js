// ZWILLING NEU (ordre du Chef, 23.12.2026) — la clé unique des écrans du Zwilling refaits d'après le nouveau Planspiel.
// Fiche : docs/schalter/zwilling-nach-planspiel-1223.md. AUS (absente ou ≠ « an ») : les écrans d'hier, exactement. Rien d'autre ne la lit autrement.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const ZWILLING_NEU_SCHALTER = "zwilling:nach_planspiel_1223";
export function zwillingNeuAn() { try { return schalterAn(ZWILLING_NEU_SCHALTER) === true; } catch { return false; } }
