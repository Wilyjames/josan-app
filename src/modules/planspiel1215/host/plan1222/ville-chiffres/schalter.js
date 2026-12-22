// PLANSPIEL 1222 · ville-chiffres (compte 4, K9) — la clé planspiel:ville_chiffres_1222 (trait bas : la forme des autres clés), livrée AUS.
//  Elle lit l'état commun app.stunde : elle n'agit que là où planspiel:plan_konzept_1222 est « an ». Fiche : docs/schalter/planspiel-ville-chiffres-1222.md.
import { schalterAn } from "../../../../../lib/schalterKarte.js";
export const VILLE_CHIFFRES_SCHALTER = "planspiel:ville_chiffres_1222";
export const villeChiffresAn = (an = schalterAn) => { try { return an(VILLE_CHIFFRES_SCHALTER) === true; } catch { return false; } };
