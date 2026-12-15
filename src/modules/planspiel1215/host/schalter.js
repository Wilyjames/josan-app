// ============================================================
//  PLANSPIEL 1215 (concept:planspiel_1215) — le Planspiel du Zwilling dans « Mein Zwilling », pour chaque profil du bureau.
//  Clé absente ou ≠ "an" = AUS : « Mein Zwilling » d'hier, rien d'autre ne se monte, rien ne s'exécute.
//  Fiche : docs/schalter/concept-planspiel-1215.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const PLANSPIEL_SCHALTER = "concept:planspiel_1215";
// Les 15 profils du bureau (roles.js DROLE_ORDER + master) : chacun a son bâtiment dans la ville. Le Mitarbeiter : pas à l'étape 1.
export const PLANSPIEL_PROFILE = Object.freeze(["chefin", "master", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"]);
// Régler : la Geschäftsführung et l'Administrator seulement (le serveur garde ses propres droits pour chaque geste).
export const PLANSPIEL_LEITUNG = Object.freeze(["chefin", "master"]);

/** La clé, lue comme toutes les autres (read_from). */
export function planspielAn(an = schalterAn) {
  try { return an(PLANSPIEL_SCHALTER) === true; } catch { return false; }
}
