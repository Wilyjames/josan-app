// V2 · VÉRIFICATION CSS — les paquets de clés concept:v2_* (docs/plan-1217/LIVRAISON-COMPLETE.md §B, clés lues par le code
// de PROD cff1236f3d et encore AUS au relevé 02:20). Un paquet = des clés allumées ENSEMBLE, prérequis d'abord ; chaque relevé
// est rattaché à son ancre V2, puis à la clé qui la monte (rapport). Ordre de `schluessel` = ordre d'allumage proposé.
export const PAKETE = Object.freeze({
  // S23 — ordre COORD 02:46Z/02:58Z : les 23 clés allumées en STAGING à 02:45Z (sans echte_daten ni terrain), avec les 8 clés de
  // la recette déjà AN en prod (pose m). C'est ce paquet que COORD passe en prod dès qu'il est VERT.
  S23: Object.freeze({ titel: "23 clés staging 02:45Z (+ 8 déjà AN en prod)", schluessel: Object.freeze([
    "fix:v2_geld_sicht_1218", "concept:v2_quellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_dossier_1218",
    "v2audit:g6_wohnort_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "v2audit:g3_messung_1218",
    "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
    "concept:v2_warum_1218", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_krise_voll_1218",
    "concept:v2_ecran_mz_1217", "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217", "concept:v2_ecran_stadt_1217",
    "concept:v2_ergebnis_1218", "concept:v2_libellen_1218", "concept:v2_signale_1218", "concept:v2_quellen_zeit_1218",
    "concept:v2_assistent_1218", "concept:v2_modell_1218", "concept:v2_ecran_steuerung_1218", "concept:v2_zwilling_suite_1218",
    "concept:v2_lage_gesten_1218", "concept:v2_lage_kopf_details_1218", "concept:v2_vergleich_tranche_1218",
  ]) }),
  // P1 — les données réelles et les écrans V2 (groupe B de allumage-pose-l-reste.md, puis les clés D-2 de la Zwilling-Steuerung).
  P1: Object.freeze({ titel: "données réelles + écrans V2", schluessel: Object.freeze([
    "concept:v2_echte_daten_1217",
    "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
    "concept:v2_warum_1218", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_krise_voll_1218",
    "concept:v2_ecran_mz_1217", "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217", "concept:v2_ecran_stadt_1217",
    "concept:v2_ecran_terrain_1217", "concept:v2_ergebnis_1218", "concept:v2_libellen_1218", "concept:v2_signale_1218",
    "concept:v2_quellen_zeit_1218", "concept:v2_assistent_1218", "concept:v2_modell_1218",
    "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_szenarien_1218", "concept:v2_ecran_modi_1218",
    "concept:v2_zwilling_suite_1218", "concept:v2_zwilling_echt_1218",
  ]) }),
  // RALLUMAGE après l'incident Kopie (19.12, docs/plan-1217/RALLUMAGE-V2-1219.md). Chaque paquet part de la prod avec
  // concept:v2_echte_daten_1217 AN (prérequis : hotfix7, aucun repli vers la Kopie) ; banc : VISUEL_KOPIE=1, 0 relevé.
  // PROD1219 — ce qui est AN en prod depuis le hotfix7 (05:59Z) : à combiner (--paket PROD1219+R0), base VISUEL_IST_OHNE_V2=1.
  PROD1219: Object.freeze({ titel: "prod après hotfix7", schluessel: Object.freeze(["concept:v2_echte_daten_1217", "fix:v2_namen_verdikt_1219"]) }),
  // R2H — les écrans HÔTES de R2 (hors des 33 clés éteintes, à allumer avec R2 sinon R2 n'affiche rien) ; sans R3 ni ergebnis.
  R2H: Object.freeze({ titel: "hôtes de R2", schluessel: Object.freeze([
    // 19.12 : sans modi ni szenarien (COORD), sans steuerung/vergleich/krise (écrans d'exercice, lisent la copie de Krise) — Lage, Wochenplan, Dossier, MZ, Terrain seuls.
    "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
    "concept:v2_ecran_mz_1217", "concept:v2_ecran_terrain_1217", "concept:v2_zwilling_echt_1218",
    "fix:v2_leitung_kennung_1219",
  ]) }),
  // R2X — ce qui part AVEC R2 (COORD 19.12) : R-4 I161b et les 2 clés B-21 présentes en prod et vues dans le DOM (signaux/dossiers).
  R2X: Object.freeze({ titel: "avec R2 : I161b + B-21 (L1)", schluessel: Object.freeze([
    "fix:v2_bestaetigt_ungelesen_1219", "concept:v2_audit_terrain_1218", "concept:v2_terrain_l1_1218",
  ]) }),
  R0: Object.freeze({ titel: "rallumage R0 · moteurs sans écran", schluessel: Object.freeze([
    "concept:v2_echte_daten_1217",
    "concept:v2_dossier_1216", "concept:v2_gedaechtnis_1216", "concept:v2_l0_1216", "concept:v2_personal_1216", "concept:v2_propagation_1216",
    "concept:v2_resilienz_1216", "concept:v2_ressourcen_1216", "concept:v2_szenario_1216", "concept:v2_zeit_1216", "concept:v2_ziel_1216",
    "concept:v2_ausfuehrung_1216", "concept:v2_quellen_1218", "concept:v2_modell_1218",
  ]) }),
  R1: Object.freeze({ titel: "rallumage R1 · données serveur réelles (sur R0)", schluessel: Object.freeze([
    "concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "concept:v2_ueberwachung_1218",
    "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217",
  ]) }),
  R2: Object.freeze({ titel: "rallumage R2 · Lage et Dossier réels (sur R1)", schluessel: Object.freeze([
    "concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218",
    "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218",
  ]) }),
  R3: Object.freeze({ titel: "rallumage R3 · Übung sur copie (décision COORD)", schluessel: Object.freeze([
    "concept:v2_zwilling_suite_1218", "concept:v2_ergebnis_1218", "concept:v2_krise_voll_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_ecran_stadt_1217",
  ]) }),
  // H7 — revue du hotfix7 (incident Kopie) : tous les écrans V2 AN + echte_daten, SAUF les 4 clés R3 restées éteintes (COORD (a)).
  // Critère : VISUEL_KOPIE=1 → 0 trace pour chefin, master, BUERO et MA, 390 et 1280.
  H7: Object.freeze({ titel: "hotfix7 · tous écrans + données réelles (sans R3)", schluessel: Object.freeze([
    "concept:v2_echte_daten_1217",
    "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217",
    "concept:v2_warum_1218", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_ecran_mz_1217",
    "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217", "concept:v2_ecran_terrain_1217", "concept:v2_ergebnis_1218",
    "concept:v2_libellen_1218", "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_quellen_zeit_1218",
    "concept:v2_assistent_1218", "concept:v2_modell_1218", "concept:v2_ecran_steuerung_1218", "concept:v2_ecran_szenarien_1218",
    "concept:v2_ecran_modi_1218", "concept:v2_zwilling_echt_1218", "concept:v2_lage_gesten_1218", "concept:v2_lage_kopf_details_1218",
    "concept:v2_bedingungen_libell_1218", "concept:v2_ueberwachung_1218", "concept:v2_dossier_1218", "concept:v2_ausfuehrung_1218",
    "concept:v2_audit_19_1218", "fix:v2_namen_verdikt_1219", "fix:v2_leitung_kennung_1219",
  ]) }),
  // P2 — les finitions et audits concept:v2_* restants de la liste B (sur P1 allumé).
  P2: Object.freeze({ titel: "finitions et audits V2 (sur P1)", schluessel: Object.freeze([
    "concept:v2_echte_daten_1217", "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217",
    "concept:v2_ecran_dossier_1217", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217", "concept:v2_krise_voll_1218",
    "concept:v2_ecran_mz_1217", "concept:v2_ecran_selbst_1217", "concept:v2_ecran_terrain_1217", "concept:v2_ecran_steuerung_1218",
    "concept:v2_lage_gesten_1218", "concept:v2_lage_kopf_details_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_krise_finition_1218",
    "concept:v2_audit16_1218", "concept:v2_audit_terrain_1218", "concept:v2_audit_zwilling_1218", "concept:v2_befund_l2_1218",
    "concept:v2_ereignisse_r10_1218", "concept:v2_erinnerung_sofort_1218", "concept:v2_pilot_1218", "concept:v2_terrain_l1_1218",
  ]) }),
});
