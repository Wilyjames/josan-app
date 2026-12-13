// Z1 · HOTFIX 4 (13.12.2026) — la clé « Digitaler Zwilling » ULTRA PREMIUM (vue tagesberichte_team, Leitung).
// AUS (absente, ≠ « an », carte illisible) : l'écran d'aujourd'hui, à l'identique. Fiche : docs/schalter/zwilling-digzw-premium-1213.md
import { schalterAn } from "../../../lib/schalterKarte.js";   // la carte posée par l'app (backendFlag) — la même source que tagesbericht/schalter.js

export const DIGZW_PREMIUM_SCHALTER = "zwilling:digzw_premium_1213";
export function digzwPremiumAn(o = {}) {
  if (o && typeof o.an === "boolean") return o.an;
  try { return schalterAn(DIGZW_PREMIUM_SCHALTER) === true; } catch { return false; }
}
