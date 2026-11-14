// ============================================================
//  14.11.2026 · TRAIN 41 · VW-06 (C9) — LA SCHULUNG : L'ORDRE DES MOTS,
//  ET LA DATE DÈS QU'AUTRE CHOSE QUE « PAYÉ » CHANGE.
//
//  POURQUOI CE FICHIER EXISTE, ET NON TROIS LIGNES AILLEURS.
//  Le banc posé `sim5-schulung-avis-ort-und-datum` ⑫ « LE 1:1 » verrouille le
//  nombre EXACT de lignes de quatre fichiers (repository.js 3947, logic.js
//  1473, VerwaltungBereich.jsx 3114, notifications/ereignisse.js 2082), parce
//  que `docs` les cite par numéro de ligne — y insérer quoi que ce soit
//  périmerait ces citations en silence. Tout ce qui est neuf vit donc ICI ;
//  dans ces fichiers, des lignes existantes sont REMPLACÉES, jamais ajoutées.
//
//  ① L'ORDRE DES MOTS. Au retour d'une Schulung de la corbeille, l'écran
//  disait d'abord « ⚠ le Mitarbeiter n'a pas été prévenu », puis seulement
//  « Schulung wiederhergestellt » : l'alarme avant la nouvelle que le geste a
//  réussi. La maison sait déjà le faire dans l'autre sens — pour
//  `schulungLoeschen` (VerwaltungBereich l.1557, correctif du 23.10, lot C ①)
//  le succès est dit D'ABORD. Le retour passe, lui, par `RueckwegKnopf`, qui
//  émet son succès APRÈS `onGrund` ; l'avertissement, crié DANS `onGrund`,
//  sortait donc avant.
//  Le contrat du bouton (« un seul bouton, une seule question, un seul chemin
//  d'erreur ») interdit de régler ça en doublant le toast chez l'appelant. La
//  chaîne devient donc une fonction nommée, `rueckwegLauf` : elle joue le
//  geste, dit le succès, puis dit l'avertissement que le geste a RENDU.
//
//  ② LA DATE. `schulungFehler` l'exigeait déjà du NEUF et quand von/bis/datum
//  changent — la garde avait été volontairement relâchée le 23.10 (lot C ⑤)
//  pour ne pas refuser « Als bezahlt markieren » sur un ancien sans date.
//  VW-06 la veut dès qu'un champ AUTRE QUE « bezahlt » change. « Payé » reste
//  donc le seul champ épargné, et le cas que la relâche protégeait tient.
//
//  INTERRUPTEUR AUS : `verwaltung:schulung_datum_und_avisfolge`.
//  AUS, les deux juges rendent exactement l'app d'aujourd'hui, au mot et à
//  l'ordre près. AUCUNE migration, AUCUN droit neuf : c'est une lecture et un
//  ordre d'affichage.
// ============================================================
import { clean } from "../../lib/format.js";
import { schalterAn } from "../../data/backendFlag.js";

export const VW06_SCHALTER = "verwaltung:schulung_datum_und_avisfolge";

/** L'interrupteur, AUS par défaut et sourd à toute panne de lecture. */
export function vw06An() {
  try { return schalterAn(VW06_SCHALTER); } catch { return false; }
}

/** Le motif, mot pour mot celui que la porte disait déjà — on ne change pas
 *  la phrase que les gens connaissent, seulement QUAND elle tombe. */
export const DATUM_PFLICHT_TEXT = "Datum ist Pflicht — ohne Datum sperrt die Schulung keinen Tag und niemand wird benachrichtigt";

/** Le seul champ épargné : « payé ». */
export const DATUM_AUSNAHME_FELD = "bezahlt";

/**
 * ② Le juge de la date. `alt` est l'enregistrement DÉJÀ en magasin, ou null
 * pour du neuf — même contrat que `schulungFehler`, dont c'est le délégué.
 * Rend le motif, ou null.
 */
export function datumPflichtFehler(s, alt = null) {
  const x = s || {};
  const a = alt || null;
  const gleich = (k) => clean(x[k]) === clean((a || {})[k]);
  if (clean(x.von) || clean(x.datum)) return null;          // une date est là : rien à exiger
  if (!a) return DATUM_PFLICHT_TEXT;                        // du neuf sans date
  if (!(gleich("von") && gleich("bis") && gleich("datum"))) return DATUM_PFLICHT_TEXT;   // effacer une date EST un changement
  if (!vw06An()) return null;                               // AUS : exactement la règle du 23.10
  for (const k of new Set([...Object.keys(x), ...Object.keys(a)]))
    if (k !== DATUM_AUSNAHME_FELD && !gleich(k)) return DATUM_PFLICHT_TEXT;
  return null;
}

/**
 * ① LE TOAST DU BOUTON DE RETOUR, qui retient l'avertissement.
 *
 * `RueckwegKnopf` N'EST PAS TOUCHÉ : décision du 23.10 (lot C ①), écrite dans
 * l'écran — « il est cité 18 fois par ligne et son contrat reste le sien » —
 * et tenue par DEUX bancs posés qui verrouillent ses 77 lignes
 * (sim5-schulung-trois-portes:176, t6p-papierkorb-rueckholung:168).
 * On ne change donc pas sa chaîne : on décore le `toast` qu'on lui passe.
 *
 * Le mandataire laisse passer chaque mot, et juste APRÈS en avoir laissé
 * passer un, il dit l'avertissement mis de côté. Comme le bouton dit son
 * succès après `onGrund`, l'avertissement sort après le succès — sans une
 * ligne de plus dans le bouton.
 *
 * AUS : `spaeter` crie tout de suite, exactement comme l'écran le faisait.
 */
const MANDATARE = new WeakMap();   // un seul mandataire par `toast` : l'écran l'obtient aux DEUX endroits sans variable nouvelle

export function rueckwegToast(toast) {
  if (typeof toast !== "function") return rohesMandat(toast);
  const schon = MANDATARE.get(toast);
  if (schon) return schon;
  const neu = rohesMandat(toast);
  MANDATARE.set(toast, neu);
  return neu;
}

function rohesMandat(toast) {
  let nachwort = null;
  const t = (text, art) => {
    toast && toast(text, art);
    if (nachwort) { const n = nachwort; nachwort = null; toast && toast("⚠ " + n, "warn"); }
  };
  /** L'avertissement du geste : gardé pour après le succès (EIN), ou dit tout de suite (AUS). */
  t.spaeter = (hinweis) => {
    if (!hinweis) return null;
    if (!vw06An()) { toast && toast("⚠ " + hinweis, "warn"); return null; }
    nachwort = hinweis;
    return hinweis;
  };
  return t;
}
