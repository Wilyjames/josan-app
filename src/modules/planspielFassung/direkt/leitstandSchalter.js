// JUMEAU-3 · 26.12.2026 — la clé du poste de pilotage (ZWILLING-LEITSTAND-1226.md, ordre du Chef), livrée AUS (fiche docs/schalter/zwilling-leitstand-1226.md).
// L'app l'envoie avec chaque lecture, la gardée comprise (host/buehne.js, d3.leitstand1226) ; la page lit ZUSATZ.leitstand1226 (seite/leitstand.js, LST.an).
import { schalterAn } from "../../../lib/schalterKarte.js";
import { LEITSTAND_SCHALTER } from "../leitstand/leitstand1226.js";

export { LEITSTAND_SCHALTER };
export function leitstandAn() { try { return schalterAn(LEITSTAND_SCHALTER) === true; } catch { return false; } }
