// S6-PLANEN (23.12.2026) — la clé de tout l'ordre « Zwilling smart » : josan:zwilling_eins_1223 (fiche : fenêtre S7).
// Absente, ≠ « an » ou carte illisible : les écrans d'hier, au caractère près.
import { schalterAn } from "../../lib/schalterKarte.js";

export const PLANEN_SMART_SCHALTER = "josan:zwilling_eins_1223";
export const planenSmartAn = () => { try { return schalterAn(PLANEN_SMART_SCHALTER) === true; } catch { return false; } };
