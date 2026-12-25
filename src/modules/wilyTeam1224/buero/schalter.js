// 25.12.2026 · « FRAG WILY » IN TEAM, BÜRO (ordre du Chef, 17:12 : « inclure Willy dans Team côté dispo … avec des liens vers le Zwilling, pour tous les profils Dispo »).
// CLÉ team:wily_dispo_1225. AUS (absente, autre valeur, carte illisible) : Team d'hier, ni ligne ni chat. Fiche : docs/schalter/team-wily-dispo-1225.md
import { schalterAn } from "../../../lib/schalterKarte.js";

export const WILY_DISPO_SCHALTER = "team:wily_dispo_1225";
let forciert = null;
export function wilyDispoAn() {
  if (forciert !== null) return forciert;
  try { return schalterAn(WILY_DISPO_SCHALTER) === true; } catch { return false; }
}
/** Banc seulement : true / false force la clé, null rend la main à la carte. */
export function wilyDispoSetzen(an) { forciert = an == null ? null : !!an; }
