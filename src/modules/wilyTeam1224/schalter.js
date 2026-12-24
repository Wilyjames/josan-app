// ============================================================
//  24.12.2026 · « FRAG WILY » IM TEAM DES MITARBEITERS (ordre du Chef : « il doit être directement intégré dans team … un chat extra qui
//  représente wily, frag wily »). CLÉ NEUVE, ÉTEINTE : team:wily_faden_1224.
//   AUS (absente, autre valeur, carte illisible) : Team d'hier, à l'octet près ; ni la ligne, ni le chat, rien de téléchargé.
//   AN : une ligne de plus en tête des Chats, et le chat (WilyFaden.jsx), chargé à l'ouverture. Aucun onglet, aucun écran, aucun droit en plus.
//  Fiche : docs/schalter/team-wily-faden-1224.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const WILY_FADEN_SCHALTER = "team:wily_faden_1224";
let forciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function wilyFadenAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(WILY_FADEN_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function wilyFadenSetzen(an) { forciert = an == null ? null : !!an; }
