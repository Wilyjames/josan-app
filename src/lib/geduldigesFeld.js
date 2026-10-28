// ============================================================
//  geduldigesFeld — LA MÉCANIQUE DU CHAMP QUI ATTEND, SANS ÉCRAN.
//
//  Wortlaut 249 (29.09.2026) : « au lieu d attendre que l on finisse d
//  ecrirele nom et que ca propose le dit nom sur sa liste deroulante ».
//
//  POURQUOI CE FICHIER EXISTE À CÔTÉ DU COMPOSANT. Cette suite de bancs n'a
//  pas de DOM (ni jsdom, ni testing-library : tout se rend en chaîne). Une
//  frappe lettre par lettre ne peut donc pas être jouée sur un vrai champ.
//  Écrire un faux champ pour le banc serait pire que rien : le banc mesurerait
//  SON objet d'essai et non le monde (15e faux vert, « un PASS qui commente le
//  désastre »).
//
//  La décision vit donc ICI, en logique pure, et `GeduldigesFeld.jsx` ne fait
//  que la brancher sur React. Le banc joue la MÊME fonction que l'écran.
//
//  CE QUE LA MÉCANIQUE GARANTIT, et que le banc KETTE mesure :
//    · une frappe n'appelle JAMAIS la porte : zéro jugement, zéro message,
//      zéro écriture, tant que le mot n'est pas fini ;
//    · le texte tapé reste le texte tapé, refus compris ;
//    · le jugement tombe à trois instants seulement — le choix dans la liste,
//      la sortie du champ, la touche Entrée — et une seule fois ;
//    · un refus porte toujours son motif ;
//    · rien n'est écrit tant que la porte refuse.
// ============================================================
import { vorschlaegeFiltern, istVollstaendigeWahl } from "./feldVorschlaege.js";

export { vorschlaegeFiltern, istVollstaendigeWahl };

/** L'état de départ : le champ montre ce que le magasin porte. */
export function feldStart(extern) {
  const e = extern == null ? "" : String(extern);
  return { text: e, extern: e, refus: "", verworfen: null, schreibungen: [], meldungen: [], urteile: 0 };
}

/** Le jugement — le SEUL endroit qui appelle la porte.
 *  @returns {object} le nouvel état. */
function urteilen(z, text, pruefen) {
  const motif = typeof pruefen === "function" ? (pruefen(text) || "") : "";
  const urteile = z.urteile + 1;
  if (motif) {
    // LE REFUS PARLE ET LE TEXTE RESTE. Une fois, sous le champ, avec son
    // motif — jamais une bulle par touche.
    return { ...z, text, refus: String(motif), urteile, meldungen: [...z.meldungen, { art: "refus", motiv: String(motif) }] };
  }
  // S065-5 — LA MEME VALEUR S'ECRIVAIT DEUX FOIS.
  // `urteilen` posait la valeur dans `schreibungen` sans toucher a `extern`.
  // Le choix dans la liste juge donc tout de suite (une ecriture), puis la
  // sortie du champ compare `z.text` a `z.extern` — toujours l'ancienne
  // valeur — et juge une SECONDE fois : taper « Anna » avec la proposition
  // ["Anna"] puis quitter le champ rendait `schreibungen` = ["Anna","Anna"].
  // Une valeur acceptee EST desormais la valeur du champ : `extern` la suit,
  // et la garde « rien n'a change » du commit fait son travail.
  // `GeduldigesFeld.jsx` l.90 compensait deja de son cote ; lecon 21 : quand
  // l'appelant doit compenser, la faute n'est pas chez lui.
  return { ...z, text, extern: text, refus: "", urteile, schreibungen: [...z.schreibungen, text] };
}

/** Un pas de la mécanique.
 *
 *  @param {object} z          l'état
 *  @param {object} ereignis   {art:"tippen"|"verlassen"|"enter"|"escape"|"aussen", text?, wert?}
 *  @param {object} opt        {pruefen, vorschlaege}
 */
export function feldSchritt(z, ereignis, opt = {}) {
  const { pruefen, vorschlaege = [] } = opt;
  const art = ereignis && ereignis.art;

  if (art === "tippen") {
    const text = ereignis.text == null ? "" : String(ereignis.text);
    // La frappe efface le refus précédent : il a été dit une fois, il ne reste
    // pas accroché à un texte qui a changé depuis.
    const nach = { ...z, text, refus: "", verworfen: null };
    // Choix DANS la liste : la valeur tapée est une proposition entière, la
    // frappe est finie, la porte juge tout de suite. C'est la seconde moitié
    // de la phrase de Wilfrid — proposer, puis accepter le choix.
    if (vorschlaege.length && istVollstaendigeWahl(vorschlaege, text)) return urteilen(nach, text, pruefen);
    return nach;
  }

  if (art === "verlassen" || art === "enter") {
    // Rien n'a changé : pas de jugement, pas de message, pas d'écriture.
    if (z.text === z.extern) return { ...z, refus: "", verworfen: null };
    return urteilen({ ...z, verworfen: null }, z.text, pruefen);
  }

  // EXT-12 · B3 (28.10) : Escape ne jette plus EN SILENCE. La valeur du
  // magasin revient comme avant, et l'état garde CE QUI a été verworfen (null : rien) —
  // le champ le dit sous lui, jusqu'au geste suivant. Rien n'est écrit.
  if (art === "escape") return { ...z, text: z.extern, refus: "", verworfen: z.text !== z.extern ? z.text : null };

  if (art === "aussen") {
    // La valeur venue du magasin (ou d'un collègue) n'est adoptée que hors
    // frappe : c'est la règle du `StabilesFeld` (24.07, n°423).
    const w = ereignis.wert == null ? "" : String(ereignis.wert);
    return { ...z, extern: w, text: ereignis.hatFokus ? z.text : w };
  }

  return z;
}

/** Joue une frappe lettre par lettre, puis ce qui suit. Le banc KETTE s'en
 *  sert pour mesurer ce que voit celui qui tape un nom entier.
 *
 *  @param {string} extern   la valeur du magasin au départ
 *  @param {string} wort     le mot tapé, lettre après lettre
 *  @param {object} opt      {pruefen, vorschlaege, abschluss:"verlassen"|"enter"|null}
 */
export function tippfolge(extern, wort, opt = {}) {
  const { abschluss = "verlassen" } = opt;
  let z = feldStart(extern);
  const w = wort == null ? "" : String(wort);
  for (let i = 1; i <= w.length; i++) z = feldSchritt(z, { art: "tippen", text: w.slice(0, i) }, opt);
  const waehrendDerFrappe = { meldungen: z.meldungen.length, schreibungen: z.schreibungen.length, urteile: z.urteile };
  if (abschluss) z = feldSchritt(z, { art: abschluss }, opt);
  return { zustand: z, waehrendDerFrappe };
}
