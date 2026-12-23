// PLANSPIEL-FASSUNG · GESTE (C2-UEBERNEHMEN, 23.12.2026) — la clé : planspiel:fassung_geste_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const FASSUNG_GESTE_SCHALTER = "planspiel:fassung_geste_1223";
export function fassungGesteAn(an = schalterAn) { try { return an(FASSUNG_GESTE_SCHALTER) === true; } catch { return false; } }
