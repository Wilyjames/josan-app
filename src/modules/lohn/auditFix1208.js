// ============================================================
//  M3 · 08.12.2026 — AUDIT LOHN, CORRECTIFS VISIBLES SOUS CLÉ.
//
//  read_from["lohn:audit_fix_1208"] === "an" allume les correctifs du circuit
//  Lohn qui changent un comportement visible sans être un bug franc (n°16, 18,
//  21, 22, 27, 28, 29-33). Absent / toute autre valeur = AUS : le comportement
//  d'avant, mot pour mot. Aucun calcul de paie ne passe par cette clé : elle
//  choisit un mois ouvert, débloque ou ajoute un refus, ou répare un texte.
//  Fiche : docs/schalter/lohn-audit-fix-1208.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const AUDIT_FIX_1208_SCHALTER = "lohn:audit_fix_1208";

/** Toute erreur de lecture = AUS. */
export function auditFix1208An() {
  try { return schalterAn(AUDIT_FIX_1208_SCHALTER) === true; } catch { return false; }
}
