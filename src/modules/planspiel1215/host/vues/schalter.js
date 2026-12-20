// ============================================================
//  PLANSPIEL 1215 · O6 VUES — la clé concept:planspiel_1215, lue comme toutes les clés concept (schalterAn, read_from).
//  Clé absente ou ≠ "an" = AUS : ni onglet ni vue ne se monte, rien ne se lit, l'écran d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const VUES_SCHALTER = "concept:planspiel_1215";
// Régler : la Geschäftsführung (chefin) et l'Administrator (master) seulement, ET le droit serveur du geste existant.
export const VUES_LEITUNG = Object.freeze(["chefin", "master"]);

export function vuesAn(an = schalterAn) {
  try { return an(VUES_SCHALTER) === true; } catch { return false; }
}
