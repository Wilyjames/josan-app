// ============================================================
//  NUIT 21.11 · n°106 (M8.ma, repris de lnw) — LE CANAL DISPOSITION↔DISPOSITION
//  N'ATTEND PAS SA CLOCHE.
//
//  `senden` (nachrichtenRepository.js) attendait `glocken(...)` et `reagieren`
//  attendait `sende` / `zurueckziehenAlle` avant de rendre la main : une porte
//  des cloches muette (hors ligne, réseau mort) gelait le geste, et la file
//  sérialisée du dépôt avec lui, alors que le message était déjà écrit.
//  Règle du train n°1 : un geste n'attend pas sa cloche. Sous la clé, la cloche
//  part EN TÂCHE DE FOND (void), ses erreurs restent au journal du navigateur
//  comme avant ; le retour de `senden` dit glocke: "hintergrund" (vrai), la
//  réaction rend { gesetzt: true } tout de suite.
//
//  Clé : dispoteam:glocke_hintergrund_1121 — AUS par défaut, lue === true
//  (docs/schalter/dispoteam-glocke-hintergrund-1121.md). AUS = la prod.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const GLOCKE_HINTERGRUND = "dispoteam:glocke_hintergrund_1121";
export function glockeHintergrundAn() { try { return schalterAn(GLOCKE_HINTERGRUND) === true; } catch { return false; } }

/** Lance `arbeit` sans l'attendre ; une erreur ne remonte jamais (journal seulement). */
export function imHintergrund(arbeit, etikett) {
  void Promise.resolve().then(arbeit).catch((e) => console.warn(etikett, e));
}
