// VILLE-FRISTEN (compte 4, K11, 22.12.2026) — la clé du paquet : planspiel:ville_fristen_1222, livrée AUS (exactement « an »). PUR.
// Forme des clés de la maison : des traits bas (scripts/messung-schalter-manifest.mjs ne reconnaît pas le trait d'union).
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_FRISTEN_SCHALTER = "planspiel:ville_fristen_1222";
export function villeFristenAn(an = schalterAn) { try { return an(VILLE_FRISTEN_SCHALTER) === true; } catch { return false; } }
