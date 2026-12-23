// PLANSPIEL-FASSUNG · JOSAN ANTWORTET IN DER STADT (compte 2, C2-ANTWORTEN, ligne 15, 23.12.2026) — la clé : planspiel:josan_antwort_1223, livrée AUS (exactement « an »). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const JOSAN_STADT_SCHALTER = "planspiel:josan_antwort_1223";
export function josanStadtAn(an = schalterAn) { try { return an(JOSAN_STADT_SCHALTER) === true; } catch { return false; } }
