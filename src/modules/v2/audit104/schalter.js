// ============================================================
//  V2 · AUDIT 10.4 (compte 2, fenêtre C2-AUDIT-10-4, lot F35, 19.12.2026) — corrections de l'audit du concept §10.4
//  (« Mein digitaler Zwilling » pour le bureau). Clé concept:v2_audit_10_4_1219, livrée AUS
//  (fiche docs/schalter/concept-v2-audit-10-4-1219.md, Empfehlung: an).
//  Lecteur pur de la carte (lib/schalterKarte.js). Sans carte, carte illisible, toute autre valeur que « an » : éteinte →
//  le relais `mitAudit104` rend l'élément d'hier (même type, mêmes props) ; rien n'est lu ni calculé.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_AUDIT_104 = "concept:v2_audit_10_4_1219";
export const v2Audit104An = () => { try { return schalterAn("concept:v2_audit_10_4_1219") === true; } catch { return false; } };
