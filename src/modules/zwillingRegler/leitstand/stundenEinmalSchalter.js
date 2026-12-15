// ============================================================
//  HOTFIX 15.12.2026 — clé hotfix:stunden_einmal_1215 : UNE heure menacée ne se compte qu'UNE fois dans les tuiles du
//  Leitstand (revue externe, point 4). Ce fichier ne porte que la clé (lu par stundenKette.js et ausnahmen.js, sans
//  import circulaire). AUS : rien ne change, à l'octet.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const STUNDEN_EINMAL_SCHALTER = "hotfix:stunden_einmal_1215";
export const stundenEinmalAn = () => { try { return schalterAn(STUNDEN_EINMAL_SCHALTER) === true; } catch { return false; } };
