// ============================================================
//  NUIT 21.11 · R17 (n°17, réécrit de a/u-app1-ba07-f9-1111) — L'IST DANS « MONAT & STATISTIK ».
//  Le calcul vit déjà dans statistik/istStunden.js (533bbdbe54, BA-07 F9, décision M1 : la
//  Geschäftsführung doit voir l'Ist) ; aucun écran ne l'appelait. MonatView le branche SOUS CETTE CLÉ :
//  colonne « Ist h » derrière « Netto h ». HEURES seulement : aucun taux, aucun euro (n°5 tient).
//
//  Clé : statistik:monat_ist_1121 — AUS par défaut, lue === true
//  (docs/schalter/statistik-monat-ist-1121.md). AUS = la prod : istH vaut null, rien ne se lit,
//  aucune colonne.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const MONAT_IST = "statistik:monat_ist_1121";
export function monatIstAn() { try { return schalterAn(MONAT_IST) === true; } catch { return false; } }
