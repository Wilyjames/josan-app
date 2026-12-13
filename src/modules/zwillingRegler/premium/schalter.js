// Z1 · HOTFIX 4 (13.12.2026) — la clé « Digitaler Zwilling » ULTRA PREMIUM (vue tagesberichte_team, Leitung).
// AUS (absente, ≠ « an », carte illisible) : l'écran d'aujourd'hui, à l'identique. Fiche : docs/schalter/zwilling-digzw-premium-1213.md
// Z1 · D1 (13.12.2026) — « Zwilling premium überall » : la clé. AUS (absente, ≠ « an », carte illisible) : le rendu d'hier.
//   Fiche : docs/schalter/zwilling-premium-ueberall-1213.md. (Fusion Z1 : les deux clés du kit commun dans un seul fichier.)
import { schalterAn } from "../../../lib/schalterKarte.js";   // la carte posée par l'app (backendFlag) — la même source que tagesbericht/schalter.js
import { schalterAn as flagAn } from "../../../data/backendFlag.js";

export const DIGZW_PREMIUM_SCHALTER = "zwilling:digzw_premium_1213";
export function digzwPremiumAn(o = {}) {
  if (o && typeof o.an === "boolean") return o.an;
  try { return schalterAn(DIGZW_PREMIUM_SCHALTER) === true; } catch { return false; }
}

export const PREMIUM_SCHALTER = "zwilling:premium_ueberall_1213";
export function premiumUeberallAn() {
  try { return flagAn(PREMIUM_SCHALTER) === true; } catch { return false; }
}
