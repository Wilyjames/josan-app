// ============================================================
//  JUMEAU LIVE 1218 · E3 — clé `planspiel:seit_blick_1218` (fiche docs/schalter/planspiel-seit-blick-1218.md), livrée AUS.
//  Clé absente, illisible ou ≠ « an » → le journal « Seit deinem letzten Blick » ne se rend pas (null) : la ville d'hier.
//  N'agit qu'avec `concept:planspiel_1215` (la ville) ; la lecture du Verlauf est posée par l'hôte (host/puls.js, PLANSPIEL).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const SEIT_BLICK_SCHALTER = "planspiel:seit_blick_1218";
/** La clé, lue comme toutes les autres (read_from). Seul « an » allume. */
export function seitBlickAn(an = schalterAn) {
  try { return an(SEIT_BLICK_SCHALTER) === true; } catch { return false; }
}
