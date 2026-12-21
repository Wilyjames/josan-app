// K-R40 (compte 3, 19.12.2026) · la clé concept:v2_team_unterkunft_1219 (AUS par défaut ; seule la valeur "an" allume).
//  Concept V2 7.7 (dates communes pour l'équipe entière) et 7.8 « Hébergement » (personne × nuit), recette R40-R43.
//  Règle des fenêtres : aucun écran concept:v2_* AN sans concept:v2_echte_daten_1217 AN → la porte exige les DEUX.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const TEAM_UNTERKUNFT = "concept:v2_team_unterkunft_1219";
export const ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const teamUnterkunftAn = (an = schalterAn) => {
  try { return an(TEAM_UNTERKUNFT) === true && an(ECHTE_DATEN) === true; } catch { return false; }
};
