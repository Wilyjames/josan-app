// ============================================================
//  V2 · AUDITRESTE · schalter.js (C2-AUDIT-RESTE, lot I8) — la clé concept:v2_audit_reste_1219, livrée AUS.
//  Porte de ./reste.js (moteur PUR) et de la ligne « Neu berechnet » du Vergleich (ansicht/V2Vergleich.jsx).
//  Clé AUS, absente ou autre chose que « an » → personne n'appelle le moteur : app identique à l'octet.
//  Fiche : docs/schalter/concept-v2-audit-reste-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_AUDIT_RESTE = "concept:v2_audit_reste_1219";
export const v2AuditResteAn = () => { try { return schalterAn(V2_AUDIT_RESTE) === true; } catch { return false; } };
