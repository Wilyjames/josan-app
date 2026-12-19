// K-TEAM-ECRAN (compte 3, 19.12.2026) · la clé concept:v2_team_ecran_1219 (AUS par défaut ; seule la valeur "an" allume).
//  Règle des fenêtres : aucun écran concept:v2_* AN sans concept:v2_echte_daten_1217 AN → la porte exige les DEUX.
//  Le moteur K-R40 garde sa propre porte (concept:v2_team_unterkunft_1219) : les trois clés doivent être AN.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const TEAM_ECRAN = "concept:v2_team_ecran_1219";
export const ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const teamEcranAn = (an = schalterAn) => {
  try { return an(TEAM_ECRAN) === true && an(ECHTE_DATEN) === true; } catch { return false; }
};
