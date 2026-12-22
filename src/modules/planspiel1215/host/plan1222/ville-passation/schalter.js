// PLANSPIEL 1222 · ville-passation (K5) — la clé du paquet, livrée AUS. Fiche : docs/schalter/planspiel-ville-passation-1222.md.
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_PASSATION_SCHALTER = "planspiel:ville_passation_1222";
export function villePassationAn(an = schalterAn) { try { return an(VILLE_PASSATION_SCHALTER) === true; } catch { return false; } }
