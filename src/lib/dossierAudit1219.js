// ============================================================
//  fix:dossier_audit_1219 (DOSSIER, 19.12.2026, audit §5 de la reprise : Neu in Team, Fahrzeugakte) — lecteur PUR
//  de la clé (lib/schalterKarte.js). Clé absente ou ≠ « an » : AUS, l'app d'hier à l'octet. Fiche : docs/schalter/fix-dossier-audit-1219.md.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { leseFehlerFuer } from "./leseFehler.js";

export const DOSSIER_AUDIT_SCHALTER = "fix:dossier_audit_1219";
export const dossierAuditAn = () => { try { return schalterAn(DOSSIER_AUDIT_SCHALTER) === true; } catch { return false; } };
/** Lot 2 : une des sources (clés, « * » final = famille) est-elle tombée selon le registre des Lesefehler ? Lecture PURE, sans
 *  hook (des bancs appellent les composants hors de React) ; AUS : toujours false, le registre n'est pas même lu. */
export const dossierAuditGefallen = (keys) => { if (!dossierAuditAn()) return false; try { return !!leseFehlerFuer(keys); } catch { return false; } };
