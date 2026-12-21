// ============================================================
//  PLANSPIEL · LAGE IM PLANSPIEL (compte 3, 21.12.2026, ordre n°138, lot L1 P-V2-LAGE de la carte 1221).
//  Clé planspiel:v2_lage_1221, livrée AUS. Lecteur pur de la carte (read_from). Fiche : docs/schalter/planspiel-v2-lage-1221.md.
//  AUS : la porte (lageOrtTor.jsx) rend null, rien n'est chargé ; le Planspiel d'hier à l'octet.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const PLANSPIEL_V2_LAGE_SCHALTER = "planspiel:v2_lage_1221";
/** `an` : la porte des bancs (sinon la carte des clés). Toute erreur : AUS. */
export const v2LageOrtAn = (an = schalterAn) => { try { return an(PLANSPIEL_V2_LAGE_SCHALTER) === true; } catch { return false; } };
/** Mêmes droits que la Lage de « Mein Zwilling » (Lage.jsx : Geschäftsführung et Administrator). */
export const LAGE_ORT_PROFILE = Object.freeze(["chefin", "master"]);
