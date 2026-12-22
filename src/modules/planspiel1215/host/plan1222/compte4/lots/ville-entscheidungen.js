// K10 · die vier Entscheidungen (V2 1.2, 7.3–7.6, 7.9) — clé planspiel:ville_entscheidungen_1222, livrée AUS.
import { schalterAn } from "../../../../../../lib/schalterKarte.js";

export const VILLE_ENTSCHEIDUNGEN_SCHALTER = "planspiel:ville_entscheidungen_1222";
export const an = (lesen = schalterAn) => { try { return lesen(VILLE_ENTSCHEIDUNGEN_SCHALTER) === true; } catch { return false; } };
export const laden = () => import("../../ville-entscheidungen/teil.js");
