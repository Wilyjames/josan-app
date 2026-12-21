// K-CSS-INVENTAIRE (19.12) — la carte des captures : clés AN de la prod relevées dans le dépôt (aucun accès réseau à la prod).
//  1. src/modules/v2/recette/cssverdict/clesAnProd.txt (relevé prod, 12:59) ;
//  2. + les clés V2 posées en prod depuis (le Chef voit « neu · V2 » dans Lage et Mein Zwilling sur a40fa78ada) :
//     les 20 clés R2 (VERDICT-CSS-R2-1219) + leurs 2 correctifs, et le paquet S23 (scripts/visuel-v2-1219/pakete.mjs).
//  `--fein` ajoute css:v2_feinschliff_1219 (la clé de ce lot).
import fs from "node:fs";
import { PAKETE } from "../visuel-v2-1219/pakete.mjs";
const PROD = fs.readFileSync(new URL("../../src/modules/v2/recette/cssverdict/clesAnProd.txt", import.meta.url), "utf8").split("\n").map((s) => s.trim()).filter(Boolean);
export const R2_20 = ["concept:v2_lage_kopf_details_1218", "concept:v2_lage_gesten_1218", "concept:v2_libellen_1218", "concept:v2_bedingungen_libell_1218", "concept:v2_signale_1218", "concept:v2_signal_zustaende_1218", "concept:v2_assistent_1218", "concept:v2_quellen_zeit_1218", "concept:v2_warum_1218",
  "concept:v2_ecran_lage_1217", "concept:v2_ecran_lage_voll_1218", "concept:v2_ecran_wochenplan_1217", "concept:v2_ecran_dossier_1217", "concept:v2_ecran_mz_1217", "concept:v2_ecran_terrain_1217", "concept:v2_zwilling_echt_1218", "fix:v2_leitung_kennung_1219",
  "fix:v2_bestaetigt_ungelesen_1219", "concept:v2_audit_terrain_1218", "concept:v2_terrain_l1_1218", "fix:v2_r2_cibles_1219", "fix:v2_r2_datum_1219"];
export const FEIN = "css:v2_feinschliff_1219";
// Règle 18:37Z : clés de paie et de Projekte ÉTEINTES en local (aucune paie à l'écran des captures).
export const AUS_PAIE_PROJEKTE = /lohn|gehalt|abrechn|stundenlohn|projekt|nachtr|geld|kosten/i;
export function karte({ fein = false } = {}) {
  const k = Object.fromEntries([...PROD, ...R2_20, ...PAKETE.S23.schluessel].filter((x) => !AUS_PAIE_PROJEKTE.test(x)).map((x) => [x, "an"]));
  if (fein) k[FEIN] = "an";
  return k;
}
export const AN_LISTE = () => Object.keys(karte()).sort();
