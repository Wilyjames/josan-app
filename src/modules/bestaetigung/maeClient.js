// ============================================================
//  LAUF 4 · ma-erreichbarkeit, partie client (D5, train 39) — L'INTERRUPTEUR.
//  `read_from["mae:client"] = "an"`, STANDARD AUS (OUI M4 13.11 19:47Z) :
//  absent ou toute autre valeur → le lot ne change rien, l'app du 38 à
//  l'identique (même nom, mêmes clés, aucune trace de refus en plus).
//  Retour : retirer la valeur (le cache se relit seul, sans redéploiement).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MAE_CLIENT = "mae:client";
export function maeClientAn() {
  try { return schalterAn(MAE_CLIENT); } catch { return false; }
}
