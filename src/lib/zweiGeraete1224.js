// MA-3 · 24.12.2026 (F2) — la clé ma:zwei_geraete_1224 (AUS par défaut ; fiche docs/schalter/ma-zwei-geraete-1224.md).
//  Sans carte lue (app rouverte, écran de connexion), la dernière valeur du serveur gardée par l'appareil répond (backendFlag.js, GEMERKTE_SCHALTER).
import { schalterWertGemerkt } from "./schalterKarte.js";
export const ZWEI_GERAETE_SCHALTER = "ma:zwei_geraete_1224";
export function zweiGeraeteAn() { try { return schalterWertGemerkt(ZWEI_GERAETE_SCHALTER) === "an"; } catch { return false; } }
