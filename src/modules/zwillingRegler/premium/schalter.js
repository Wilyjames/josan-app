// Z1 · D1 (13.12.2026) — « Zwilling premium überall » : la clé. AUS (absente, ≠ « an », carte illisible) : le rendu d'hier.
// Z1 · HOTFIX 4 (13.12.2026) — + la clé « Digitaler Zwilling » ULTRA PREMIUM (vue tagesberichte_team, Leitung), même règle.
//   Fiche : docs/schalter/zwilling-digzw-premium-1213.md. Lue par lib/schalterKarte.js (la carte que backendFlag pose dans
//   l'app ; la même que tagesbericht/schalter.js).
import { schalterAn } from "../../../data/backendFlag.js";
import { schalterAn as karteAn } from "../../../lib/schalterKarte.js";

export const PREMIUM_SCHALTER = "zwilling:premium_ueberall_1213";
export function premiumUeberallAn() {
  try { return schalterAn(PREMIUM_SCHALTER) === true; } catch { return false; }
}

export const DIGZW_PREMIUM_SCHALTER = "zwilling:digzw_premium_1213";
export function digzwPremiumAn(o = {}) {
  if (o && typeof o.an === "boolean") return o.an;
  try { return karteAn(DIGZW_PREMIUM_SCHALTER) === true; } catch { return false; }
}
