// PLANSPIEL-FASSUNG · STOPP (compte 4, K7, L3, 23.12.2026) — la clé : planspiel:fassung_stopp_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const FASSUNG_STOPP_SCHALTER = "planspiel:fassung_stopp_1223";
export function fassungStoppAn(an = schalterAn) { try { return an(FASSUNG_STOPP_SCHALTER) === true; } catch { return false; } }
