// ============================================================
//  HOTFIX 13.11 — LA « ARBEITSZEITREGELUNG » GOUVERNE TOUT AFFICHAGE ArbZG.
//
//  Ordre du propriétaire : quand la Arbeitszeitregelung est AUS
//  (`read_from["planung:arbzg_streng"]` ≠ « an »), AUCUN contrôle ni
//  avertissement ArbZG ne s'affiche, et rien ne bloque.
//
//  La porte d'écriture (planung.js, arbzgSchreiben.js), `arbzgZelle` et la
//  porte serveur lisent déjà cette clé. Les AVERTISSEMENTS, eux, ne la
//  lisaient pas : `arbzgMap` (puces « ⚠ ArbZG » du plan, liste des conflits,
//  tiroir de la Einsatzsteuerung, Assistent), les phrases du Beifahrer
//  (repos, plafond du jour), la Vorwarnung « Arbeitszeitgesetz verletzt »,
//  la ligne ArbZG de l'aperçu « Handeln » et la pastille de repos.
//
//  Ce module est leur aiguillage UNIQUE : même clé, même lecture que la
//  porte (`schalterAn`, injectable pour les bancs). Les fonctions de
//  mesure (`arbzgMap`, `beifahrerPlan`) restent pures et inchangées.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { ARBZG_STRENG } from "../../lib/arbzgSchreiben.js";
import { arbzgMap } from "../../lib/planungsAssistent.js";
import { beifahrerPlanQuelle, PLAN_REGEL } from "../../lib/smart/beifahrerPlan.js";

/** Vrai seulement quand la Arbeitszeitregelung est « an ». */
export function arbzgRegelungAn(schalter = null) {
  try { return !!(schalter || schalterAn)(ARBZG_STRENG); } catch { return false; }   // lecture tombée = AUS (le Standard)
}

const LEER = Object.freeze({});

/** `arbzgMap`, ou une carte vide quand la Arbeitszeitregelung est AUS. */
export function arbzgMapGeregelt(week, schalter = null) {
  return arbzgRegelungAn(schalter) ? arbzgMap(week) : LEER;
}

/** Les règles du Beifahrer qui sont des règles ArbZG. */
export const ARBZG_PLAN_REGELN = Object.freeze([PLAN_REGEL.RUHE, PLAN_REGEL.TAG_PLAFOND]);

/** Les phrases du Beifahrer, sans les phrases ArbZG quand la Regelung est AUS. */
export function beifahrerPlanQuelleGeregelt(e, schalter = null) {
  const r = beifahrerPlanQuelle(e);
  if (!Array.isArray(r) || arbzgRegelungAn(schalter)) return r;
  return r.filter((s) => !(s && ARBZG_PLAN_REGELN.includes(s.regel)));
}
