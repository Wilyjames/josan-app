// D1 (RECETTE-60, R07) — 90 nuits demandées, 62 comptées sans le dire : 3 100 € au lieu de 4 500 €.
// Clé fix:naechte_voll_1222, AUS par défaut : la borne muette de 62 jours reste celle d'hier.
// AN : un compte de nuits n'a plus de borne ; une LISTE de jours s'arrête à dix ans, et la saisie d'un candidat plus
// long est refusée avec une phrase ; un Auftrag que la Machbarkeit ne lit pas en entier n'a pas de prix.
import { schalterAn } from "./schalterKarte.js";

export const NAECHTE_VOLL_SCHALTER = "fix:naechte_voll_1222";
export const MAX_TAGE_GESTERN = 62;
export const MAX_TAGE_LISTE = 3660;
export const ZEITRAUM_ZU_LANG = `Zeitraum zu lang: höchstens ${MAX_TAGE_LISTE} Tage.`;
export const KEIN_PREIS_GEKUERZT = "Zeitraum zu lang: nicht alle Nächte gelesen, daher kein Preis";

export function naechteVollAn() {
  try { return schalterAn(NAECHTE_VOLL_SCHALTER) === true; } catch { return false; }
}
