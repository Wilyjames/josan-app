// ZWILLING NACH PLANSPIEL 1223 — la clé commune (Z0 la tient ; ici seulement lue). Exactement « an » ; tout le reste = l'écran d'hier.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const NACH_PLANSPIEL_SCHALTER = "zwilling:nach_planspiel_1223";
export function steuerungNeuAn(an = schalterAn) { try { return an(NACH_PLANSPIEL_SCHALTER) === true; } catch { return false; } }
