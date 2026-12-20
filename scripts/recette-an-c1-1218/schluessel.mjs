// RECETTE-AN · COMPTE 1 — les clés (lues le 18.12.2026 avec scripts/allumage-1218/allumer.mjs --liste sur
// reprise/plan-1217 @c7a761528d) et la base (prod d'aujourd'hui).
import fs from "node:fs";

/** docs/plan-1217/allumage-pose-m.md, sans §12 (vernetzung:pont_1218) — 11 clés. */
export const POSE_M = Object.freeze([
  "fix:v2_geld_sicht_1218", "concept:v2_quellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_lage_kopf_details_1218",
  "concept:v2_lage_gesten_1218", "concept:v2_vergleich_tranche_1218", "concept:v2_dossier_1218", "v2audit:g6_wohnort_1218",
  "concept:v2_ausfuehrung_1218", "concept:v2_audit_19_1218", "v2audit:g3_messung_1218",
]);
/** docs/plan-1217/allumage-pose-l-reste.md, groupe B (B.1–B.18, a/b compris ; echte_daten compris) — 20 clés. */
export const GRUPPE_B = Object.freeze([
  "concept:v2_echte_daten_1217", "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217",
  "concept:v2_ecran_dossier_1217", "concept:v2_warum_1218", "concept:v2_ecran_vergleich_1217", "concept:v2_ecran_krise_1217",
  "concept:v2_krise_voll_1218", "concept:v2_ecran_mz_1217", "concept:v2_ecran_selbst_1217", "concept:v2_selbst_faelle_1217",
  "concept:v2_ecran_stadt_1217", "concept:v2_ecran_terrain_1217", "concept:v2_ergebnis_1218", "concept:v2_libellen_1218",
  "concept:v2_signale_1218", "concept:v2_quellen_zeit_1218", "concept:v2_assistent_1218", "concept:v2_modell_1218",
]);
/** Ordre COORD 22:55 : pour que l'écran « Ergebniskontrolle » (concept:v2_ergebnis_1218, B.15) soit atteignable, son lien
 *  demande aussi la suite D (concept:v2_zwilling_suite_1218) et l'accueil « Zwilling-Steuerung » qui le porte
 *  (concept:v2_ecran_steuerung_1218, onglet Ziele de la Zwilling-Steuerung). Les deux sont dans la pose m (fiches
 *  docs/schalter/) mais sur AUCUNE liste d'allumage — signalé à COORD. */
export const ZUSATZ_ERGEBNIS = Object.freeze(["concept:v2_zwilling_suite_1218", "concept:v2_ecran_steuerung_1218"]);
export const SCHLUESSEL_AN = Object.freeze([...POSE_M, ...GRUPPE_B, ...ZUSATZ_ERGEBNIS]);

/** La base = les interrupteurs « an »/« ein » de la prod (docs/plan-1217/einstellung/ist-prod.json, relevé 20:30Z, sans les
 *  portes de lecture kvs:/lies_zeile/schreib_zeile/eigen_* que la boot-bank pose elle-même) + les 7 allumages COORD de 20:40Z
 *  à 22:19Z. vernetzung:wirkung_lohn_1217 n'y est jamais (paie). Fichier : basis-prod.json (généré, voir README). */
export const BASIS_AN = Object.freeze(JSON.parse(fs.readFileSync(new URL("./basis-prod.json", import.meta.url), "utf8")));
