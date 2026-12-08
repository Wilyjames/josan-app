// ============================================================
//  M3 · AUDIT-FIX 08.12.2026 (branche m3/dispo-verw-fix-1208) — la clé client des comportements NOUVEAUX de ce lot.
//  read_from["netz:audit_fix_1208"] = "an" ; absent, « aus », illisible : AUS (le comportement d'hier).
//  Fiche : docs/schalter/netz-audit-fix-1208.md. Les vrais défauts (lecture tombée dite, ordre d'écriture) ne passent
//  PAS par cette clé ; seuls les gestes neufs (une confirmation de plus) l'attendent.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const AUDIT_FIX_1208_SCHALTER = "netz:audit_fix_1208";
export function auditFix1208An() {
  try { return schalterAn(AUDIT_FIX_1208_SCHALTER) === true; } catch { return false; }
}
