// JUMEAU-1 · 26.12.2026 — la clé du poste de pilotage (ZWILLING-LEITSTAND-1226.md, ordre du Chef vers 11:35), une seule pour toutes ses parties, livrée AUS (fiche docs/schalter/zwilling-leitstand-1226.md).
// L'app l'envoie avec chaque lecture, la gardée comprise (host/buehne.js, d3.leitstand1226) ; la page lit LEIT.an (seite/ruhe-grund.js) et porte la classe « leit ». Éteinte : la page d'avant.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const LEITSTAND_SCHALTER = "zwilling:leitstand_1226";
export function leitstandAn() { try { return schalterAn(LEITSTAND_SCHALTER) === true; } catch { return false; } }
