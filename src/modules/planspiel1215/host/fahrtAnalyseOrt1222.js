// C2-KONZEPT-RESTE P12 · 22.12.2026 — la clé, les lieux et le droit de « Passen die Vorschläge noch? » (concept V2, R58). PUR.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const FAHRT_SCHALTER = "planspiel:fahrt_analyse_1222";
export function fahrtAnalyseAn(an = schalterAn) { try { return an(FAHRT_SCHALTER) === true; } catch { return false; } }
/** Le métier, la condition « Fahrt » et l'écran Fahrgemeinschaft dans la ville. */
export const FAHRT_ORTE = Object.freeze(["prof.fahrgemeinschaft", "bed.fahrt", "mod.fahrgemeinschaft"]);
export const fahrtErlaubt = (rechte) => Array.isArray(rechte) && rechte.includes("fahrgemeinschaft");
