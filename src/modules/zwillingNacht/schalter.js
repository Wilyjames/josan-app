// ============================================================
//  24.12.2026 · T3 (SMART-ZWILLING-TIEF-1224) — DER ZWILLING PROBT MORGEN. CLÉ NEUVE, ÉTEINTE : zwilling:nacht_probe_1224.
//   AUS (absente, autre valeur, carte illisible) : rien n'est lu, rien n'est calculé, rien ne se montre.
//   AN : les pannes de demain sont jouées hors du fil de l'écran, et une ligne dit combien de plans de rechange sont prêts.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const NACHT_PROBE_SCHALTER = "zwilling:nacht_probe_1224";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function nachtProbeAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(NACHT_PROBE_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function nachtProbeSetzen(an) { forciert = an == null ? null : !!an; }
