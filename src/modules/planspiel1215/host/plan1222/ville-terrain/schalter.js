// PLANSPIEL 1222 · ville-terrain (K8) — la clé : l'employé et le Sakra sur place, leur propre chaîne et UNE prochaine action, dans la ville.
// Livrée AUS (absente ou ≠ "an") : la ville et l'app Mitarbeiter d'hier, rien n'est chargé. Fiche : docs/schalter/planspiel-ville-terrain-1222.md.
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_TERRAIN_SCHALTER = "planspiel:ville_terrain_1222";
export function villeTerrainAn(an = schalterAn) {
  try { return an(VILLE_TERRAIN_SCHALTER) === true; } catch { return false; }
}
