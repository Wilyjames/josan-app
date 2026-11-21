// ============================================================
//  n°229a (M6 ojns, M8 21.11) — INTERRUPTEUR `ketten:spaete_lesung_verworfen_1121`, AUS.
//  ErsatzKetteHost : la lecture d'ouverture (`kettenRepository.holen`) partie AVANT un geste pouvait répondre APRÈS
//  lui et reposer l'état ANTÉRIEUR de la chaîne par-dessus celui que la porte venait de rendre (nachGeste).
//   · AUS (défaut, pas d'entrée) : aujourd'hui, octet pour octet ;
//   · « an » : une lecture d'ouverture qui répond après un geste est écartée (le geste a la chaîne la plus neuve).
//  Fiche : docs/schalter/ketten-spaete-lesung-verworfen-1121.md
//  Banc : src/modules/ketten/__tests__/n229a-ersatzkette-course.test.jsx (deux positions)
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const SPAETE_LESUNG_VERWORFEN = "ketten:spaete_lesung_verworfen_1121";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function spaeteLesungVerworfenAn() { try { return schalterAn(SPAETE_LESUNG_VERWORFEN) === true; } catch { return false; } }
