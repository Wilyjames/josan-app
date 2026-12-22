// PLANSPIEL · ÜBUNG AUF DER KOPIE DIESER MINUTE (22.12.2026) — la clé. Fiche : docs/schalter/planspiel-uebung-minute-1222.md. Livrée AUS.
//  Sans les deux correctifs du moteur (C2-SIM-KERN), « niemand passt » serait la réponse à tout : l'exercice enseignerait une
//  erreur. Il n'existe donc que si les trois clés sont AN.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const UEBUNG_SCHALTER = "planspiel:uebung_minute_1222";
export const UEBUNG_BRAUCHT = Object.freeze(["fix:ersatz_echte_personen_1222", "fix:szenarien_ausfall_fenster_1222"]);
/** `an` : la porte des bancs. Toute erreur : AUS. */
export const uebungAn = (an = schalterAn) => { try { return an(UEBUNG_SCHALTER) === true && UEBUNG_BRAUCHT.every((k) => an(k) === true); } catch { return false; } };
