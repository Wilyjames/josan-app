// ZIEL → PLAN DANS LA VILLE (ZWILLING-SMART-4, 25.12.2026) — la clé : zwilling:drei_plaene_stadt_1225, livrée AUS (exactement « an »). Sans zwilling:ziel_drei_plaene_1224 : rien non plus. PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const DREI_STADT_SCHALTER = "zwilling:drei_plaene_stadt_1225", KANAL = "josan-planspiel", ART = "drei-plaene-auf", MARKE = "josan-planspiel-drei-plaene-an", RUF = "josan-drei-plaene-ziel";   // RUF : dans l'app seulement (satz.js → empfang.js)
export const dreiStadtAn = (an = schalterAn) => { try { return an(DREI_STADT_SCHALTER) === true && an("zwilling:ziel_drei_plaene_1224") === true; } catch { return false; } };
