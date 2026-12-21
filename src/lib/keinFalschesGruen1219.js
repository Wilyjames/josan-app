// ============================================================
//  fix:kein_falsches_gruen_1219 (DOSSIER, 19.12.2026, règle du Chef « rien d'inventé ») — lecteur PUR de la clé
//  (lib/schalterKarte.js). Clé absente ou ≠ « an » : AUS, l'app d'hier à l'octet. Fiche : docs/schalter/fix-kein-falsches-gruen-1219.md.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const KEIN_FALSCHES_GRUEN_SCHALTER = "fix:kein_falsches_gruen_1219";
export const keinFalschesGruenAn = () => { try { return schalterAn(KEIN_FALSCHES_GRUEN_SCHALTER) === true; } catch { return false; } };
