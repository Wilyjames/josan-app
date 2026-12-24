// ============================================================
//  24.12.2026 · T5 (SMART-ZWILLING-TIEF-1224) — EIN BERICHT DES AUTOPILOTEN. CLÉ NEUVE, ÉTEINTE : zwilling:autopilot_bericht_1224.
//   AUS (absente, autre valeur, carte illisible) : rien n'est lu, rien ne se montre.
//   AN : une ligne de la Lage dit ce que le Zwilling a fait seul aujourd'hui, tous moteurs confondus. Elle ne règle rien :
//        aucun niveau n'est écrit, aucun pas n'est lancé.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const AUTOPILOT_BERICHT_SCHALTER = "zwilling:autopilot_bericht_1224";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function autopilotBerichtAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(AUTOPILOT_BERICHT_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function autopilotBerichtSetzen(an) { forciert = an == null ? null : !!an; }
