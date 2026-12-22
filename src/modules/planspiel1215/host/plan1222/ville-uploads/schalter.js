// ============================================================
//  K4 · 22.12.2026 — DER WEG DER BELEGE in den Gebäuden der Stadt (H.4). Clé planspiel:ville_uploads_1222, livrée AUS (exactement « an »).
//  AUS : aucun pied, rien n'est chargé, rien n'est lu → la ville d'hier à l'octet. Fiche docs/schalter/planspiel-ville-uploads-1222.md.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_UPLOADS_SCHALTER = "planspiel:ville_uploads_1222";
export function villeUploadsAn(an = schalterAn) { try { return an(VILLE_UPLOADS_SCHALTER) === true; } catch { return false; } }
