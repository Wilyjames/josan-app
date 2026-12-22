// PLANSPIEL 1222 · ville-terrain (K8) — la clé : l'employé et le Sakra sur place, leur propre chaîne et UNE prochaine action, dans la ville.
// Livrée AUS (absente ou ≠ "an") : la ville et l'app Mitarbeiter d'hier, rien n'est chargé. Fiche : docs/schalter/planspiel-ville-terrain-1222.md.
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_TERRAIN_SCHALTER = "planspiel:ville_terrain_1222";
export function villeTerrainAn(an = schalterAn) {
  try { return an(VILLE_TERRAIN_SCHALTER) === true; } catch { return false; }
}

// Les plaques « Sakra » / « Mitarbeiter » sur la carte ont leur propre clé : elles changent l'image, le Chef décide. Fiche : docs/schalter/planspiel-ville-terrain-namen-1222.md.
export const VILLE_TERRAIN_NAMEN_SCHALTER = "planspiel:ville_terrain_namen_1222";
export function villeTerrainNamenAn(an = schalterAn) {
  try { return an(VILLE_TERRAIN_NAMEN_SCHALTER) === true; } catch { return false; }
}
