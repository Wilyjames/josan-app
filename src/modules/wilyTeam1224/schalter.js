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

// « tu dois également inclure Wily dans Team côté Dispo … pour tous les profils Dispo » (Chef, 25.12.2026). CLÉ NEUVE, ÉTEINTE : team:wily_buero_1225.
//   AUS : Team du bureau d'hier. AN : la ligne « Frag Wily » en tête des Chats, le chat, et ses liens vers le Digitaler Zwilling.   Fiche : docs/schalter/team-wily-buero-1225.md
export const WILY_BUERO_SCHALTER = "team:wily_buero_1225";
let forciertBuero = null;
export function wilyBueroAn() {
  if (forciertBuero !== null) return forciertBuero;
  try { return schalterAn(WILY_BUERO_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function wilyBueroSetzen(an) { forciertBuero = an == null ? null : !!an; }

// « Tout ce que Smart et Willy peuvent faire, il faut également l'intégrer dans Team » (Chef, 25.12.2026). CLÉ NEUVE, ÉTEINTE : team:wily_alles_1226, seulement avec team:wily_buero_1225.
//   AUS : « Frag Wily » d'hier. AN : « Heute », « Verlauf », « Favoriten », l'étoile et « Heute im Blick » dans le chat, sans quitter Team.   Fiche : docs/schalter/team-wily-alles-1226.md
export const WILY_ALLES_SCHALTER = "team:wily_alles_1226";
let forciertAlles = null;
export function wilyAllesAn() {
  if (!wilyBueroAn()) return false; if (forciertAlles !== null) return forciertAlles;
  try { return schalterAn(WILY_ALLES_SCHALTER) === true; } catch { return false; }
}
/** Ce que l'écran « Wily » reçoit et que les autres endroits (Team, son tiroir, la ville) n'avaient pas : la liste du jour du menu et ce qui est aufgeschoben. Sans elles, « Heute » était vide et une Entscheidung « nicht gelesen ». Clé éteinte : rien. */
export const wilyBueroWelt = (fileWelt, aufschuebe) => (wilyAllesAn() ? { fileWelt, aufschuebe } : {});
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function wilyAllesSetzen(an) { forciertAlles = an == null ? null : !!an; }
