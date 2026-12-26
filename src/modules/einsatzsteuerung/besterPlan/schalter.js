// ============================================================
//  24.12.2026 · ORDRE DU CHEF (NICHT-GELESEN-1224, part P) — LE MEILLEUR PLAN, PROPOSÉ AVANT « PLAN SENDEN ».
//  CLÉ NEUVE, ÉTEINTE : planung:bester_plan_vor_senden_1224.
//   AUS (absente, autre valeur, carte illisible) : la ligne « Plan senden » d'hier, rien de lu, rien de calculé.
//   AN : au-dessus de la ligne, le meilleur plan de la semaine en cours (le calcul de « Der beste Plan » du Zwilling).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const BESTER_PLAN_VOR_SENDEN = "planung:bester_plan_vor_senden_1224";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function besterPlanVorSendenAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(BESTER_PLAN_VOR_SENDEN) === true; } catch { return false; }
}
/** 25.12.2026 (ZWILLING-SMART-2) : auch für jede KOMMENDE Woche, die im Wochenplan offen ist. Neuer Schlüssel, aus ; nur zusammen mit dem ersten. */
export const BESTER_PLAN_WOCHE = "planung:bester_plan_woche_1225";
let forciertWoche = null;
export function besterPlanWocheAn() {
  if (!besterPlanVorSendenAn()) return false; if (forciertWoche !== null) return forciertWoche;
  try { return schalterAn(BESTER_PLAN_WOCHE) === true; } catch { return false; }
}
export function besterPlanWocheSetzen(an) { forciertWoche = an == null ? null : !!an; }
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function besterPlanVorSendenSetzen(an) { forciert = an == null ? null : !!an; }
/** 26.12.2026 (ZWILLING-SMART-2) : der Plan sagt, wenn er Nachweise nicht prüfen konnte. Neuer Schlüssel, aus. */
export const PLAN_UNGEPRUEFT = "planung:plan_ungeprueft_1226";
let forciertUngeprueft = null;
export function planUngeprueftAn() { if (forciertUngeprueft !== null) return forciertUngeprueft; try { return schalterAn(PLAN_UNGEPRUEFT) === true; } catch { return false; } }
export function planUngeprueftSetzen(an) { forciertUngeprueft = an == null ? null : !!an; }
/** Was ein Gerät von der Nacht behält (zwillingNacht/merken.js), gilt nur für dieselbe Rechnung : mit diesem Schlüssel ein eigenes Fach. */
export const merkWer = (wer) => (planUngeprueftAn() ? `${wer}|nachweise` : wer);
