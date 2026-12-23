// PLANSPIEL-FASSUNG · ANTWORT (compte 2, C2-ANTWORTEN, L3b, 23.12.2026) — la clé : planspiel:fassung_antwort_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const FASSUNG_ANTWORT_SCHALTER = "planspiel:fassung_antwort_1223";
export function fassungAntwortAn(an = schalterAn) { try { return an(FASSUNG_ANTWORT_SCHALTER) === true; } catch { return false; } }
