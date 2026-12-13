// ============================================================
//  FIX (Z1, 13.12.2026) — clé `fix:netz_lesen_ohne_stamm_1213`. Prod, client_fehler_zaehler : `rpc:tagesbericht_stamm_lesen`
//  42501, chaque jour du 07.12 au 11.12 (3 à 9 par jour). Cause : « Cockpit · Mein Teil des Netzes » (NetzCockpitLesen) et
//  « Mein Teil des Netzes » (NetzQvLesen) se montent HORS Leitung et lisent le Stamm, réservé à la Leitung
//  (tagesbericht_konto() = 'leitung') : le refus est certain, il ne sert qu'aux noms des fonctions, et l'écran montre déjà
//  les noms lisibles des ids quand il manque. AN : ces deux vues ne demandent plus le Stamm (aucune erreur comptée).
//  AUS : l'appel d'hier. Écart AN : un compte multi-profils dont un profil est Leitung, regardant sous un profil hors
//  Leitung, verrait les noms lisibles des ids au lieu des noms du Stamm.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const NETZ_LESEN_OHNE_STAMM = "fix:netz_lesen_ohne_stamm_1213";
export function netzLesenOhneStamm() {
  try { return schalterAn(NETZ_LESEN_OHNE_STAMM) === true; } catch { return false; }
}

/** La lecture du Stamm pour les vues en lecture du Netz : AN → null sans appel ; AUS → l'appel d'hier. */
export function stammFuerNetzLesen(stamm) {
  return netzLesenOhneStamm() ? Promise.resolve(null) : Promise.resolve().then(() => stamm.stammLesen());
}
