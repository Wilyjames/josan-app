// ============================================================
//  fix:v2_lage_schnell3_1220 (AUS par défaut) — n°130, 3e lot : les lecteurs de la Lage (Leitstand, Regelkreis, Q2/Q3,
//  Kette premium, Beifahrer, Startseite) appelaient `weekEinsaetze` (lib/woche.js, PAIE : non lu, non touché) à chaque
//  rendu, pour les mêmes semaines : ~680 appels pendant le chargement de la Lage (mesure K-CONCEPT-LOTS, 5d6600b624 n°2).
//  AN : `weekEinsaetzeGemerkt` (lib/weekEinsaetzeCache.js, PERF 03.11, même contrat : une liste fraîche de copies à chaque
//  appel ; recalcul quand la semaine, ses blocks, le stand des réglages ou lohn:ohne_pause_schicht changent ; jamais en
//  cache pour un brouillon de geste). AUS : `weekEinsaetze`, l'appel d'hier.
//  Les appelants ne changent que leur ligne d'import (même nombre de lignes).
// ============================================================
import { weekEinsaetze } from "./woche.js";
import { weekEinsaetzeGemerkt } from "./weekEinsaetzeCache.js";
import { schalterAn } from "./schalterKarte.js";

export const LAGE_SCHNELL3_SCHALTER = "fix:v2_lage_schnell3_1220";
export const lageSchnell3An = (an = schalterAn) => { try { return an(LAGE_SCHNELL3_SCHALTER) === true; } catch { return false; } };

/** Même contrat que `weekEinsaetze(week)`. AN : servi par le cache de la semaine ; AUS : l'appel d'hier. */
export function weekEinsaetzeLage(week) {
  return lageSchnell3An() ? weekEinsaetzeGemerkt(week) : weekEinsaetze(week);
}
