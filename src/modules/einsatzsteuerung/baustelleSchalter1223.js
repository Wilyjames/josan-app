// A1 · 23.12.2026 — la clé de la carte de la Baustelle, seule : App.jsx la lit sans charger la carte (fiche docs/schalter/baustelle-karte-1223.md).
import { schalterAn } from "../../data/backendFlag.js";

export const BAUSTELLE_KARTE_SCHALTER = "baustelle:karte_1223";
export const baustelleKarteAn = () => { try { return schalterAn(BAUSTELLE_KARTE_SCHALTER) === true; } catch { return false; } };
