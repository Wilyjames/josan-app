// SMART-3 · 26.12.2026 — Smart, Team, Wily und Zwilling, eine Anwendung (ordre du Chef de 15:06 ; AUFTRAG-VIER-APPS-1226.md). Livrée AUS (fiche docs/schalter/zwilling-vier-apps-1226.md).
import { schalterAn } from "../schalterKarte.js";
export const VIER_APPS_SCHALTER = "zwilling:vier_apps_1226";
export function vierAppsAn() { try { return schalterAn(VIER_APPS_SCHALTER) === true; } catch { return false; } }
