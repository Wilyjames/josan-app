// ============================================================
//  11.11.2026 · M2 HOTFIX MARGE — l'interrupteur `wirtschaft:marge_rechnung`.
//
//  Lu comme les autres interrupteurs d'écran (`app_config.read_from`, relu
//  toutes les 5 minutes par `readFromKarte`). Valeur ON : « ein ». Absent,
//  autre valeur ou carte illisible : AUS — la marge reste celle de
//  l'encaissé, chiffre pour chiffre. Séparé de `geld.js` pour que le moteur
//  d'argent reste pur (aucune lecture de carte, aucun import du backend).
//  Fiche : docs/schalter/wirtschaft-marge-rechnung.md.
// ============================================================
import { readFromKarte } from "../data/backendFlag.js";
import { MARGE_RECHNUNG_SCHALTER } from "./geld.js";

/** `karte` : pour le banc ; sinon la carte chargée par ce navigateur. */
export function margeRechnungAn(karte) {
  try { return (karte || readFromKarte())[MARGE_RECHNUNG_SCHALTER] === "ein"; } catch { return false; }
}
