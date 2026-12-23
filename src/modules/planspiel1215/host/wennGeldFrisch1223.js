// PLANSPIEL · « WENN? » : LES COÛTS SUIVENT L'APP (compte 4, 23.12.2026). Clé planspiel:wenn_geld_frisch_1223, livrée AUS (docs/schalter/planspiel-wenn-geld-frisch-1223.md).
// AUS : la règle d'hier (un bilan par jour et par session). AN : relus à l'ouverture de « Wenn? » et après un changement utile (plan1222/wirtschaft/frisch.js).
import { schalterAn } from "../../../lib/schalterKarte.js";

export const GELD_FRISCH_SCHALTER = "planspiel:wenn_geld_frisch_1223";
export const geldFrischAn = (an = schalterAn) => { try { return an(GELD_FRISCH_SCHALTER) === true; } catch { return false; } };
