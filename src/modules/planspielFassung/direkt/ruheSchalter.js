// JUMEAU-1 · 24.12.2026 — la clé de la ville calme, livrée AUS (fiche docs/schalter/zwilling-ruhe-1224.md ; ordre du Chef du 24.12., 14:32).
// L'app l'envoie avec chaque lecture, la gardée comprise (host/buehne.js, d3.ruhe) ; la page lit ZUSATZ.ruhe (seite/ruhe-grund.js) et met la classe « ruhe ».
import { schalterAn } from "../../../lib/schalterKarte.js";

export const RUHE_SCHALTER = "zwilling:ruhe_1224";
export function ruheAn() { try { return schalterAn(RUHE_SCHALTER) === true; } catch { return false; } }
