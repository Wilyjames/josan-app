// K2 (compte 4, 22.12.2026) — les modules Abläufe, LN, Projekte et Geld dans leurs bâtiments. Clé livrée AUS : rien n'est chargé.
import { schalterAn } from "../../../../../../lib/schalterKarte.js";

export const VILLE_LN_GELD_SCHALTER = "planspiel:ville_module_ln_geld_1222";
export const an = (lesen = schalterAn) => { try { return lesen(VILLE_LN_GELD_SCHALTER) === true; } catch { return false; } };
export const laden = () => import("../../ville-module-ln-geld/teil.js");
