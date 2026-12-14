// ============================================================
//  Z1 · Leitstand ULTRA PREMIUM (13.12.2026) — la clé. `zwilling:leitstand_premium_1213` : AUS (absente, ≠ « an »,
//  carte illisible) = le Leitstand de fix2, au caractère près. Dépend de zwilling:leitstand_voll_1213.
//  Fiche : docs/schalter/zwilling-leitstand-premium-1213.md
// ============================================================
import { schalterAn } from "../../../data/backendFlag.js";

export const LEITSTAND_PREMIUM_SCHALTER = "zwilling:leitstand_premium_1213";
export const leitstandPremiumAn = () => { try { return schalterAn(LEITSTAND_PREMIUM_SCHALTER) === true; } catch { return false; } };
