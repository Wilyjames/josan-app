// ============================================================
//  Z1 · HOTFIX 3 (13.12.2026) — LA CLÉ DE L'ÉCRAN « REGLER & SIMULATION » PREMIUM.
//  `zwilling:regler_premium_1213` (AUS par défaut). AUS : les cinq onglets d'aujourd'hui, à l'octet.
//  AN : les cinq onglets premium (reglerPremium/*), toujours sous la clé de la page `zwilling:regler_1213`.
//  Fiche : docs/schalter/zwilling-regler-premium-1213.md.
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const REGLER_PREMIUM_SCHALTER = "zwilling:regler_premium_1213";
export const reglerPremiumAn = () => { try { return schalterAn(REGLER_PREMIUM_SCHALTER) === true; } catch { return false; } };
