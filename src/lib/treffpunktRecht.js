// =============================================================================
// HOTFIX-FLOTTE (ordre de le propriétaire 11.11 ~12:05Z, point 5) — QUI ÉCRIT LE TREFFPUNKT.
// « SEULS le Unterkunft-Manager et le Tank-Manager peuvent modifier le Treffpunkt. »
// (+ master / chefin, qui écrivent tout).
//
// C'est un RETRAIT de droit pour l'Einsatzleitung (et tout autre profil qui écrit
// le plan) : il est donc derrière un INTERRUPTEUR AUS (règle permanente).
//   app_config.read_from["plan:treffpunkt_nur_uk_kraft"] = "an"  → EIN
//   absent / toute autre valeur / carte illisible                → AUS (Standard, Prod)
// AUS = le comportement d'aujourd'hui, byte-gleich : cette fonction répond `true`
// et les gardes existantes (darfSchreiben("plan"), mois clos) décident seules.
// Retour : retirer la valeur (le cache read_from se relit toutes les 5 minutes).
// Fiche : docs/schalter/plan-treffpunkt-nur-uk-kraft.md. Bascule : le propriétaire.
// =============================================================================
import { schalterAn } from "../data/backendFlag.js";

export const TREFFPUNKT_SCHALTER = "plan:treffpunkt_nur_uk_kraft";
export const TREFFPUNKT_SCHREIBER = Object.freeze(["master", "chefin", "unterkunft", "kraftstoff"]);

/** L'interrupteur, lu sans jamais jeter (illisible = AUS). */
export function treffpunktSchalterAn() {
  try { return schalterAn(TREFFPUNKT_SCHALTER) === true; } catch { return false; }
}

/** Le profil `drole` peut-il modifier le Treffpunkt ?
 *  AUS → true (aucune garde de plus que celles d'aujourd'hui).
 *  EIN → seulement master, chefin, unterkunft, kraftstoff.
 *  `an` peut être donné (bancs) ; sinon il est lu dans read_from. */
export function treffpunktDarf(drole, an = treffpunktSchalterAn()) {
  if (an !== true) return true;
  return TREFFPUNKT_SCHREIBER.includes(String(drole || ""));
}
