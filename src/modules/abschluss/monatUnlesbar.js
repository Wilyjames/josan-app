// ============================================================
//  H3 · contrôle de la prod (06.11.2026) — UN MOIS QU'ON N'A PAS PU LIRE
//  N'EST PAS UN MOIS OUVERT.
//
//  Trois portes de geste (durchfuehrung `korrekturKontext`, zeitbefund
//  `abschlussKontext`, ln dossier `monatGeschlossen`) lisaient le
//  Monatsabschluss avec la même indulgence : `sGet` ne jette pas, une lecture
//  tombée rend le repli `{}`, et le mois passait pour ouvert — une correction
//  d'un mois payé passait sans le droit ni le motif. Décision (b) du
//  coordinateur : « inconnu » applique AUX GESTES la règle du mois clos (le
//  rôle et un motif, exactement comme pour un mois fermé), et le message dit
//  la vérité : « nicht lesbar … wie geschlossen behandelt », jamais
//  « geschlossen ». La certitude se lit à la porte du magasin, comme H1.3 du
//  hotfix : `frischGelesen` (le serveur a répondu) et `leseFehlerFuer` (la
//  lecture est tombée). Les écrivains de fond de la Fahrgemeinschaft gardent
//  leur option `{ hintergrund }` (fahrgemeinschaft/repository.js:54).
// ============================================================
import { frischGelesen } from "../../lib/storage.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";

export const ABSCHLUSS_SCHLUESSEL = "state:monatsabschluss";   // = ABSCHLUSS_KEY (./repository.js), sans importer le dépôt (pas de cycle)

export const MONAT_UNLESBAR = "Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt";

/** Vrai quand la dernière lecture du Monatsabschluss a abouti au serveur. */
export function monatSicherGelesen() {
  return frischGelesen(ABSCHLUSS_SCHLUESSEL) && !leseFehlerFuer(ABSCHLUSS_SCHLUESSEL);
}

/** Le résultat de `korrekturPruefen` d'un mois traité comme clos parce
 *  qu'illisible : mêmes exigences, mais chaque refus dit pourquoi. */
export function alsGeschlossenUnlesbar(unlesbar, kontext) {
  if (!unlesbar || !kontext) return kontext;
  return { ...kontext, monatUnlesbar: true,
    fehler: (kontext.fehler || []).map((f) => `${MONAT_UNLESBAR}: ${f} — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann.`),   // P012-3 (11.11) : le refus dit aussi quoi faire (hors ligne, la ligne n'a pas de champ Grund)
    // tour 2 : le texte montré AVANT de valider (befehle.metier.js) ne dit pas « abgeschlossen » non plus
    // tour 4 : et il ne renvoie pas au Nachtrag, que la même panne ferme (zeitbefund, abrechnungNachtragen)
    ...(kontext.hinweis ? { hinweis: `${MONAT_UNLESBAR} — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann.` } : {}) };
}
