// ============================================================
//  V2 · ANSCHLUSS · SichtAuditMarke1220.jsx (n°105, lot 17, compte 3, 20.12.2026) — la relecture de la fiche du dossier est notée
//  au journal des lectures (§16.5), UNE fois au montage. Ne rend RIEN (aucun nœud) ; clé concept:v2_sicht_audit_1220 AUS :
//  sichtAuditDazu rend null (aucun hook, aucune file, aucun envoi).
// ============================================================
import { createElement, useEffect } from "react";
import { sichtAuditAn, sichtAuditMelden } from "./sichtAudit1220.js";

export function SichtAuditMarke({ dossierId, profil }) {
  useEffect(() => { sichtAuditMelden({ profil, verdiktId: dossierId, geste: "dossier_gelesen", kanal: "ansicht" }); }, [dossierId, profil]);
  return null;
}

/** Monté par la fiche du dossier (SignalMarken.jsx) : AUS → null. */
export function sichtAuditDazu(dossierId, profil, { an = sichtAuditAn } = {}) {
  try { return an() === true && dossierId ? createElement(SichtAuditMarke, { dossierId, profil }) : null; } catch { return null; }
}
