// PLANSPIEL-FASSUNG · PROJEKT (C2-SIM-FREI, L6, 23.12.2026) — la clé : planspiel:fassung_projekt_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const FASSUNG_PROJEKT_SCHALTER = "planspiel:fassung_projekt_1223";
export function fassungProjektAn(an = schalterAn) { try { return an(FASSUNG_PROJEKT_SCHALTER) === true; } catch { return false; } }
