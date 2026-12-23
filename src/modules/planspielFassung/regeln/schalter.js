// PLANSPIEL-FASSUNG · REGELN (C2-PLAN-EINSTELLEN, L1, 23.12.2026) — la clé : planspiel:fassung_einstellen_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const FASSUNG_EINSTELLEN_SCHALTER = "planspiel:fassung_einstellen_1223";
export function fassungEinstellenAn(an = schalterAn) { try { return an(FASSUNG_EINSTELLEN_SCHALTER) === true; } catch { return false; } }
