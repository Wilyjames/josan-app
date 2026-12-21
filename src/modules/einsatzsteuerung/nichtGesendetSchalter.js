// ============================================================
//  16.11.2026 · T44 · P3 P38 — « Plan noch nicht gesendet », derrière une clé.
//
//  Deux gestes NEUFS à l'écran du planificateur, donc ÉTEINTS :
//   (1) le dépliant « Plan senden » s'ouvre de lui-même quand quelqu'un attend ;
//   (2) le signal du haut `PlanNichtGesendetHinweis` dit « Plan noch nicht
//       gesendet (n) » et mène au bouton.
//  AUS = l'écran d'aujourd'hui : dépliant fermé, aucun signal. Ni la garde ni
//  le compte ne changent — ils restent ceux de `planSendenLage`.
//
//  « an » = allumé. Absente, autre valeur, carte illisible : AUS.
//  Banc : `nichtGesendetSetzen(true|false)` force, `(null)` rend la carte.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const NICHT_GESENDET_HINWEIS = "plan:nicht_gesendet_hinweis";

let forciert = null;

/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function nichtGesendetHinweisAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(NICHT_GESENDET_HINWEIS) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function nichtGesendetSetzen(an) { forciert = an == null ? null : !!an; }
