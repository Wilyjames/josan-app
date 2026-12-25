// ============================================================
//  24.12.2026 · T2 (SMART-ZWILLING-TIEF-1224) — DIE FOLGEN VOR JEDER GESTE. CLÉ NEUVE, ÉTEINTE : zwilling:folgen_vor_geste_1224.
//   AUS (absente, autre valeur, carte illisible) : les écrans d'hier, rien de lu, rien de calculé, ce dossier n'est pas chargé.
//   AN : avant le geste, une ligne dit ce qu'il provoque et la meilleure solution (le moteur de la ville, simkern).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const FOLGEN_VOR_GESTE = "zwilling:folgen_vor_geste_1224";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function folgenVorGesteAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(FOLGEN_VOR_GESTE) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function folgenVorGesteSetzen(an) { forciert = an == null ? null : !!an; }
/** « Der Zwilling löst » (zwilling:loest_alles_1224) : un appui agit. Même règle : seulement « an ». */
export const loestAllesAn = () => { if (forciert !== null) return forciert; try { return schalterAn("zwilling:loest_alles_1224") === true; } catch { return false; } };
