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

// LOT 2c : ce qui est déjà tombé. CLÉ NEUVE, ÉTEINTE : zwilling:schon_ausgefallen_1224. Ne compte que si la clé du jour est AN aussi.
export const SCHON_SCHALTER = "zwilling:schon_ausgefallen_1224";
let schonForciert = null;
export function schonAn() {
  if (!nachtProbeAn()) return false;
  if (schonForciert !== null) return schonForciert;
  try { return schalterAn(SCHON_SCHALTER) === true; } catch { return false; }
}
export function schonSetzen(an) { schonForciert = an == null ? null : !!an; }

// LOT 4a : le partage par le serveur. CLÉ NEUVE, ÉTEINTE : zwilling:nacht_teilen_1224 (lue aussi par le serveur, migration 20261224008800).
export const NACHT_TEILEN_SCHALTER = "zwilling:nacht_teilen_1224";
let teilenForciert = null;
export function nachtTeilenAn() {
  if (!nachtProbeAn()) return false;
  if (teilenForciert !== null) return teilenForciert;
  try { return schalterAn(NACHT_TEILEN_SCHALTER) === true; } catch { return false; }
}
export function nachtTeilenSetzen(an) { teilenForciert = an == null ? null : !!an; }

// LOT 3 : la semaine. CLÉ NEUVE, ÉTEINTE : zwilling:nacht_woche_1224. Ne compte que si la clé du jour est AN aussi.
export const NACHT_WOCHE_SCHALTER = "zwilling:nacht_woche_1224";
let wocheForciert = null;
export function nachtWocheAn() {
  if (!nachtProbeAn()) return false;
  if (wocheForciert !== null) return wocheForciert;
  try { return schalterAn(NACHT_WOCHE_SCHALTER) === true; } catch { return false; }
}
export function nachtWocheSetzen(an) { wocheForciert = an == null ? null : !!an; }

// Ordre du Chef, 24.12., 23:08 : « des alternatives proposées, un bouton et ça va ». La clé commune de « Der Zwilling löst » (lib/zwilling/loesen/vertrag.js) : AUS, un seul plan, comme hier.
export const LOEST_SCHALTER = "zwilling:loest_alles_1224";
let loestForciert = null;
export function andereAn() { if (loestForciert !== null) return loestForciert; try { return schalterAn(LOEST_SCHALTER) === true; } catch { return false; } }
export function andereSetzen(an) { loestForciert = an == null ? null : !!an; }
/** Combien de solutions demander au moteur pour en trouver trois avec un autre nom (il compte aussi les variantes de lit et de trajet). */
export const WEGE_ZAHL = 12;
