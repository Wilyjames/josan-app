// ============================================================
//  M9 (05.12, sur demande de M3 12:26Z) — la carte sous laquelle l'audit JUGE : la carte de prod du moment (relue par M3 au
//  train21 : 1373 clés, fed99c3e6076 ; m9-netz-emoji-1205/karte.js, vérifiée par son banc unitaire), PLUS la clé du lot visuel
//  netz:audit_bild_1205 = an. Le défaut 4 de l'audit (graisses EN LIGNE du Cockpit) et les emoji ne se corrigent que sous cette
//  clé (style en ligne = DOM ; AUS = la base à l'octet, gardée par les bancs md5 « AUS = base »). L'audit juge donc l'écran tel
//  qu'il sera une fois la clé allumée. carte-prod-1205.json (la carte 0801 d'origine, 1370 clés) reste la trace de la passe
//  AVANT (base afd5b1e51c, 8 rouges sur 21).
// ============================================================
import { karte } from "../m9-netz-emoji-1205/karte.js";

export const AUDIT_KARTE = Object.freeze(karte(true));
