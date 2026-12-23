// PLANSPIEL 1222 · VILLE-PROGNOSE (compte 4) — la clé (livrée AUS, exactement « an ») et le lieu. PUR.
import { schalterAn } from "../../../../../lib/schalterKarte.js";
export const VILLE_PROGNOSE_SCHALTER = "planspiel:ville_prognose_1222";
export function villePrognoseAn(an = schalterAn) { try { return an(VILLE_PROGNOSE_SCHALTER) === true; } catch { return false; } }
export const PROGNOSE_ORT = "org.voraus";
