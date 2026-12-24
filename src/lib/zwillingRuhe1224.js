// JUMEAU-3 · 24.12.2026 — la clé commune des jumeaux calmes : `zwilling:ruhe_1224`, exactement « an » (AUS par défaut : les écrans d'hier).
// Lecteur seul, sans autre import que la carte des clés : pour les écrans qui n'ont pas déjà le leur.
import { schalterAn } from "./schalterKarte.js";
export const RUHE_SCHALTER = "zwilling:ruhe_1224";
export const ruheAn = (an = schalterAn) => { try { return an(RUHE_SCHALTER) === true; } catch { return false; } };
