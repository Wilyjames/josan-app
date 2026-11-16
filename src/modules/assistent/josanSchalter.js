// ============================================================
//  JOSAN · LES INTERRUPTEURS DE LA FENÊTRE F5 (docs/PLAN-SMART-1112.md §5).
//
//  Même modèle que `src/modules/smart/schalter.js` (fenêtre F1) : une clé de
//  `read_from` (app_config), lue par `readFromKarte` (src/data/backendFlag.js).
//  Absente, ou toute valeur autre que « ein » : AUS, et l'assistant se
//  comporte AU BIT PRÈS comme avant l'étape. Le retour se fait en retirant la
//  clé (le cache se relit toutes les 5 minutes). Fiches : docs/schalter/josan-*.md.
//
//  Le lecteur est injectable (`setJosanSchalterLeser`) pour les bancs : un banc
//  n'écrit jamais dans app_config, il pose un lecteur, mesure, et le rend.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";   // T40 B : lecteur pur, posé par backendFlag

/** Les interrupteurs de la fenêtre F5 (une clé par étape JA). */
export const JOSAN_SCHALTER = Object.freeze({
  WOHER: "josan.woher",
  ARBZG_TOR: "josan.arbzg_tor",
  ZUSTAENDIG: "josan.zustaendig",
  VORWARNEN: "josan.vorwarnen",
  LERNEN: "josan.lernen",
  HANDELN: "josan.handeln",
  DIMENSIONEN: "josan.dimensionen",   // 12.11 · G5–G7 : Vorschau, Erfahrung, Verbunden dans la réponse
});

let leser = null;

/** Banc seulement : pose un lecteur `() => ({ clé: "ein" })`, ou `null`. */
export function setJosanSchalterLeser(fn) {
  leser = typeof fn === "function" ? fn : null;
}

/** L'interrupteur est-il sur « ein » ? Toute erreur de lecture = AUS. */
export function josanSchalterAn(name) {
  try {
    const karte = leser ? leser() : readFromKarte();
    return !!karte && typeof karte === "object" && karte[String(name)] === "ein";
  } catch {
    return false;
  }
}
