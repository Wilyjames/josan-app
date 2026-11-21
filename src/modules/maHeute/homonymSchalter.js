// ============================================================
//  M8 · nuit 21.11.2026 — L'INTERRUPTEUR du lot « Heute, homonymes ».
//  `read_from["maheute:homonym_maid_1121"] = "an"`, STANDARD AUS (verdict M6) :
//  absent ou toute autre valeur → « Heute » juge « ma » Schicht par le nom
//  seul, l'écran d'avant à l'identique.
//  Retour : retirer la valeur (le cache se relit seul, sans redéploiement).
//  Fiche : docs/schalter/maheute-homonym-maid-1121.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const HEUTE_HOMONYM = "maheute:homonym_maid_1121";
export function heuteHomonymAn() {
  try { return schalterAn(HEUTE_HOMONYM); } catch { return false; }
}
