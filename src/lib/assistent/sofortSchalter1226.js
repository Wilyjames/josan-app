// A5 · 26.12.2026 — der Schlüssel zu « Wily antwortet sofort » (Fiche docs/schalter/josan-sofort-1226.md). Geliefert aus ; aus : das kleine Stück (sofort1226.js) wird nicht geladen.
import { schalterAn } from "../schalterKarte.js";

export const SOFORT_SCHALTER = "josan:sofort_1226";
export const sofortAn = () => { try { return schalterAn(SOFORT_SCHALTER) === true; } catch { return false; } };
