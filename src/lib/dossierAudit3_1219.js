// ============================================================
//  fix:dossier_audit_3_1219 (compte 3, K-DOSSIER-AUDIT-3, 19.12.2026) — lecteur PUR de la clé (lib/schalterKarte.js) et
//  le choix du texte d'un vide. Même méthode que fix:dossier_audit_1219 (lib/dossierAudit1219.js) : une source dont la
//  lecture est tombée (registre Lesefehler, ou la requête en erreur) n'est jamais un « vide » ; l'écran dit « nicht
//  gelesen ». Clé absente ou ≠ « an » : `leerText` rend le texte d'hier, mot pour mot — l'app d'hier à l'octet.
//  Fiche : docs/schalter/fix-dossier-audit-3-1219.md.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const DOSSIER_AUDIT_3_SCHALTER = "fix:dossier_audit_3_1219";
export const dossierAudit3An = () => { try { return schalterAn(DOSSIER_AUDIT_3_SCHALTER) === true; } catch { return false; } };

/** Les clés du registre Lesefehler à écouter, ou null (clé AUS : rien n'est écouté). */
export const auditQuellen = (keys) => (dossierAudit3An() ? keys : null);

/** Le texte d'un vide : clé AN et lecture tombée → `nichtGelesen` ; sinon `leer`, le texte d'hier, tel quel. */
export const leerText = (gefallen, nichtGelesen, leer) => (dossierAudit3An() && !!gefallen ? nichtGelesen : leer);

/** Les textes « nicht gelesen » du lot (allemand, passés par tt() à l'écran). */
export const NICHT_GELESEN = Object.freeze({
  nachrichten: "Nachrichten nicht gelesen — die Liste ist also nicht unbedingt leer.",
  faden: "Nachrichten nicht gelesen.",
  dokumente: "Dokumente nicht gelesen — die Liste ist also nicht unbedingt leer.",
  fassungen: "Fassungen nicht gelesen.",
  checkliste: "Nachweise nicht gelesen — die Checkliste ist nicht geprüft.",
  kontakte: "Kontakte nicht gelesen.",
});
