// JUMEAU-1 · 25.12.2026 — la clé du dossier commun (DOSSIER-SMART-1225.md, ordre du Chef de 01:48 et 01:56), livrée AUS (fiche docs/schalter/zwilling-dossier-1225.md).
// L'app l'envoie avec chaque lecture, la gardée comprise (host/buehne.js, d3.dossier1225) ; la page lit ZUSATZ.dossier1225 (seite/ruhe-grund.js, DOS.an).
import { schalterAn } from "../../../lib/schalterKarte.js";

export const DOSSIER_SCHALTER = "zwilling:dossier_1225";
export function dossierAn() { try { return schalterAn(DOSSIER_SCHALTER) === true; } catch { return false; } }
