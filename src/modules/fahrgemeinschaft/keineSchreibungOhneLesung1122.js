// ============================================================
//  22.11.2026 · M8 nuit, lot « h3-fg-ecrasement » (audit E2 n°700/701/707/708) — PAS D'ÉCRITURE SANS LECTURE.
//  `stornoKaskade` et `aktualitaetPruefen` (repository.js, écrivains de fond, sans personne devant) réécrivent
//  toute la clé `state:fahrgemeinschaften` depuis ce qu'ils viennent de lire. Quand CETTE lecture est tombée
//  (lecture levée, repli, miroir), ils écrivaient quand même. En mode équipe, le CAS de lib/storage.js retient
//  déjà l'écrasement (banc src/__tests__/m8-nuit-1122/fg-team-lecture-tombee-cas.test.js) ; cette garde, côté
//  client, ne tente même plus l'écriture — même règle que `h3ListeSicher` (monateZu.js) pour mitarbeiterEntfernt.
//  Clé neuve AUS `fahrgemeinschaft:keine_schreibung_ohne_lesung_1122` (fiche docs/schalter) : AUS = aujourd'hui,
//  octet pour octet. AN : lecture pas sûre → rien n'est écrit, un avertissement en console, et la valeur rendue
//  (liste vide, comme « rien à faire ») porte `abgebrochen` avec la phrase de `FG_LISTE_UNLESBAR`.
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { frischGelesen } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { FG_LISTE_UNLESBAR } from "./monateZu.js";

export const FG_OHNE_LESUNG_SCHALTER = "fahrgemeinschaft:keine_schreibung_ohne_lesung_1122";
export function fgOhneLesungAn() { try { return schalterAn(FG_OHNE_LESUNG_SCHALTER) === true; } catch { return false; } }

/** `null` : la lecture de `key` est sûre (ou la clé est AUS), l'écrivain continue. Sinon : le refus à rendre tel quel. */
export function fgOhneLesungHalt(key, wer) {
  if (!fgOhneLesungAn()) return null;
  if (frischGelesen(key) && !leseFehlerFuer(key)) return null;
  console.warn(`[fahrgemeinschaft] ${wer} übersprungen — Lesung gefallen`, key);
  return Object.assign([], { abgebrochen: `${FG_LISTE_UNLESBAR} (${key}).` });
}
