// C2-KONZEPT-RESTE P9 · 22.12.2026 — la clé et les lieux de l'exercice « Üben, wenn etwas nicht klappt » (concept V2, R15 à R18). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const UEBUNG_SCHALTER = "planspiel:uebung_panne_1222";
export function uebungPanneAn(an = schalterAn) { try { return an(UEBUNG_SCHALTER) === true; } catch { return false; } }
/** « Hände » (qui exécute) et « Umsetzung ». */
export const UEBUNG_ORTE = Object.freeze(["org.haende", "ort.umsetzung"]);
