// ============================================================
//  AUDIT Fuhrpark / Material / Kraftstoff (08.12.2026) — LA CLÉ DU VISIBLE.
//  read_from["fuhrpark:audit_fix_1208"] = "an" allume les changements visibles
//  qui ne sont pas de purs correctifs (confort C1–C10, G13 Material, G14, G15,
//  G16). Absente ou toute autre valeur : AUS, l'écran d'hier.
//  Les vrais correctifs (B1, B2, B3, G17, G1, G2, G3, G4–G12) passent sans clé.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const AUDIT_FIX_1208_SCHALTER = "fuhrpark:audit_fix_1208";
/** AUS par défaut ; une carte illisible vaut AUS. */
export function auditFix1208An() { try { return schalterAn(AUDIT_FIX_1208_SCHALTER) === true; } catch { return false; } }
