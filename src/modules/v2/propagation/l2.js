// ============================================================
//  V2-TERRAIN LOT L2 (plan 1217, 18.12.2026) — les arts du serveur nées de 20261218525000 (v2_befund_l2_ticken), qui
//  portent le NOM de leur ligne §12.1 (fahrer_fehlt, unterkunft_weg, lv_knapp, verantwortlich_fehlt). Ces lignes n'avaient pas
//  d'`art` serveur (« befund ») : sans cette clé, un fait du serveur à leur nom n'est pas reconnu.
//  Clé concept:v2_befund_l2_1218 (même nom au serveur). AUS : l2DefId rend null pour tout → le catalogue comme hier.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_BEFUND_L2 = "concept:v2_befund_l2_1218";
export const l2An = () => { try { return schalterAn(V2_BEFUND_L2) === true; } catch { return false; } };
export const L2_ARTEN = Object.freeze(["fahrer_fehlt", "unterkunft_weg", "lv_knapp", "verantwortlich_fehlt"]);

/** L'id de ligne §12.1 pour une art L2 (son propre nom) ; null si la clé est AUS ou si l'art n'en est pas une. */
export function l2DefId(art, an = l2An) {
  if (!L2_ARTEN.includes(art)) return null;
  try { return an() ? art : null; } catch { return null; }
}
