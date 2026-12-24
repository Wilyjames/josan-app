// JUMEAU-1 · 24.12.2026 — la clé de la ville calme, livrée AUS (fiche docs/schalter/zwilling-ruhe-1224.md ; ordre du Chef du 24.12., 14:32).
// L'app pose la marque avant la première image de la page ; la page (seite/ruhe.js) la lit et met la classe « ruhe ». Rien d'autre.
import { schalterAn } from "../../../data/backendFlag.js";

export const RUHE_SCHALTER = "zwilling:ruhe_1224";
export const RUHE_AN_MARKE = "josan-planspiel-ruhe-an";
export function ruheAn() { try { return schalterAn(RUHE_SCHALTER) === true; } catch { return false; } }
