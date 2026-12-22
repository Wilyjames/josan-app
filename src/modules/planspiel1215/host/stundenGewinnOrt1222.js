// C2-KONZEPT-RESTE P10 · 22.12.2026 — la clé et les lieux de « Was bringt es, wenn ein Problem gelöst ist? » (concept V2, R45 ; 6.7). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const GEWINN_SCHALTER = "planspiel:stunden_gewinn_1222";
export function stundenGewinnAn(an = schalterAn) { try { return an(GEWINN_SCHALTER) === true; } catch { return false; } }
/** « Simulation » et « Umsetzung ». */
export const GEWINN_ORTE = Object.freeze(["org.sim", "ort.umsetzung"]);
