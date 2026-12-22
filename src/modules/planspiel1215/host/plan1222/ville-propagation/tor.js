// ============================================================
//  PLANSPIEL 1222 · VILLE-PROPAGATION (paquet K6, compte 4) — la clé planspiel:ville_propagation_1222, livrée AUS.
//  AUS (absente ou ≠ « an ») : compte4/tor.js ne charge rien, la ville d'hier à l'octet.
//  AN : les conséquences d'un fait se voient dans la ville au moment du fait (teil.js).
//  Branchement : ../compte4/lots/ville-propagation.js. Fiche : docs/schalter/planspiel-ville-propagation-1222.md.
// ============================================================
import { schalterAn } from "../../../../../lib/schalterKarte.js";

export const VILLE_PROPAGATION_SCHALTER = "planspiel:ville_propagation_1222";
export const villePropagationAn = (an = schalterAn) => { try { return an(VILLE_PROPAGATION_SCHALTER) === true; } catch { return false; } };
