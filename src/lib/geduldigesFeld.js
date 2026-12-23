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

/** r35 B3 — ce que le champ dit quand Escape a jeté une saisie (clé de `tt()`). */
export const ESCAPE_HINWEIS = "Eingabe verworfen — der vorige Wert gilt wieder";

/** PR-dispo-c-13 (11.11.2026) — CE QUE LE CHAMP DIT QUAND QUELQU'UN D'AUTRE A
 *  ÉCRIT LE MÊME CHAMP PENDANT LA FRAPPE.
 *
 *  Wortlaut l. 5569-5572, exigence ② : « une collision réelle se résout au
 *  niveau du Kasten et SE VOIT ». Hors frappe, la maison ouvre déjà sa porte
 *  de conflits ; pendant la frappe, la sortie du champ écrasait la valeur du
 *  collègue sans un mot (Wochenplan, deux Einsatzleiter sur le même Kasten).
 *
 *  La valeur du collègue est NOMMÉE : sans elle, celui qui tient le champ ne
 *  peut pas décider. La maison ne parle qu'allemand (`i18n.js`, 26.10.2026) :
 *  le texte composé EST sa clé. */
export function fremdHinweis(jetzt) {
  return "Inzwischen von jemand anderem geändert: " + (jetzt == null ? "" : String(jetzt))
    + " — Enter überschreibt, Escape übernimmt.";
}

/** Une valeur entière posée d'un coup ? (InputEvent.inputType ; un événement
 *  sans type — posé par programme — ou un champ sans focus : oui). */
export function istEinsetzen(inputType, hatFokus) {
  if (!hatFokus) return true;
  const t = inputType == null ? "" : String(inputType);
  return t === "" || t === "insertFromPaste" || t === "insertFromDrop" || t === "insertReplacementText" || t === "insertFromYank";
}

/** L'état de départ : le champ montre ce que le magasin porte. */
export function feldStart(extern) {
  const e = extern == null ? "" : String(extern);
  return { text: e, extern: e, refus: "", hinweis: "", schreibungen: [], meldungen: [], urteile: 0, fremd: null, getippt: false };
}

/** Le jugement — le SEUL endroit qui appelle la porte.
 *  @returns {object} le nouvel état. */
function urteilen(z, text, pruefen) {
  const motif = typeof pruefen === "function" ? (pruefen(text) || "") : "";
  const urteile = z.urteile + 1;
  if (motif) {
    // LE REFUS PARLE ET LE TEXTE RESTE. Une fois, sous le champ, avec son
    // motif — jamais une bulle par touche.
    return { ...z, text, refus: String(motif), hinweis: "", fremd: null, urteile, meldungen: [...z.meldungen, { art: "refus", motiv: String(motif) }] };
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
  return { ...z, text, extern: text, refus: "", hinweis: "", fremd: null, getippt: false, urteile, schreibungen: [...z.schreibungen, text] };
}

/** PR-dispo-c-13 — L'ACHÈVEMENT. Entre la frappe et la porte, UNE question :
 *  le magasin a-t-il changé sous le champ pendant que la personne tapait ?
 *
 *  Oui, et ce qu'elle tient n'est pas la valeur arrivée → on N'ÉCRIT PAS au
 *  premier coup : on le dit, une fois, avec la valeur du collègue. La porte
 *  n'est pas appelée (`urteile` ne bouge pas) : il n'y a rien à juger tant que
 *  la décision n'est pas prise. Le second coup écrase (la décision est dite,
 *  `gesagt`), Escape adopte la valeur fraîche — `extern` la porte déjà.
 *
 *  TOUS les chemins d'écriture passent ici : la sortie du champ, Entrée, le
 *  choix dans la liste et la valeur posée d'un coup. Un seul d'entre eux qui
 *  l'éviterait rendrait la perte silencieuse à nouveau. */
function abschliessen(z, text, pruefen) {
  const f = z.fremd;
  // l-revue-b, après le train 31 — ON NE RETIENT QUE CE QUE LA PERSONNE A TAPÉ.
  // LOT K 2 (11.11.2026) rend au champ une saisie que le magasin a REFUSÉE et
  // nomme la collision lui-même (`lohnKollisionText`, LohnBereich.jsx) : le
  // composant pose alors `text` sans aucune frappe et traite la relecture comme
  // « pendant la frappe » (`hatFokus: hatFokus.current || entwurf != null`).
  // Là, un second avertissement serait un doublon, et le premier Entrée doit
  // RENVOYER la saisie — c'est la règle de LOT K 2, et son banc l'épingle
  // (`modules/lohn/__tests__/lot-k2-kollision-wird-benannt`). `getippt`
  // distingue les deux : une valeur rendue par l'hôte n'est pas une frappe.
  if (f && !f.gesagt && z.getippt && text !== f.jetzt) {
    return { ...z, text, refus: "", hinweis: fremdHinweis(f.jetzt),
      meldungen: [...z.meldungen, { art: "fremd", jetzt: f.jetzt, mein: text }],
      fremd: { ...f, gesagt: true } };
  }
  return urteilen(z, text, pruefen);
}

/** Un pas de la mécanique.
 *
 *  @param {object} z          l'état
 *  @param {object} ereignis   {art:"tippen"|"einsetzen"|"verlassen"|"enter"|"escape"|"aussen", text?, wert?}
 *  @param {object} opt        {pruefen, vorschlaege}
 */
export function feldSchritt(z, ereignis, opt = {}) {
  const { pruefen, vorschlaege = [] } = opt;
  const art = ereignis && ereignis.art;

  if (art === "tippen") {
    const text = ereignis.text == null ? "" : String(ereignis.text);
    // La frappe efface le refus précédent : il a été dit une fois, il ne reste
    // pas accroché à un texte qui a changé depuis.
    const nach = { ...z, text, refus: "", hinweis: "", getippt: true };
    // Choix DANS la liste : la valeur tapée est une proposition entière, la
    // frappe est finie, la porte juge tout de suite. C'est la seconde moitié
    // de la phrase de Proprietaire — proposer, puis accepter le choix.
    if (vorschlaege.length && istVollstaendigeWahl(vorschlaege, text)) return abschliessen(nach, text, pruefen);
    return nach;
  }

  if (art === "verlassen" || art === "enter") {
    // Rien n'a changé : pas de jugement, pas de message, pas d'écriture.
    // (Et plus rien à trancher : la valeur du collègue EST celle du champ.)
    if (z.text === z.extern) return { ...z, refus: "", fremd: null };
    return abschliessen(z, z.text, pruefen);
  }

  // r35 B3 (27.10.2026, Écran-Tester) — ESCAPE NE JETTE PLUS EN SILENCE.
  // La valeur du magasin revient (inchangé), et le champ le DIT, une fois :
  // celui qui a tapé « Fatim » puis Échap doit voir que sa saisie est partie.
  // Rien à jeter (texte = magasin) : rien à dire.
  if (art === "escape") {
    const verworfen = z.text !== z.extern;
    return { ...z, text: z.extern, refus: "", fremd: null, hinweis: verworfen ? ESCAPE_HINWEIS : "",
      meldungen: verworfen ? [...z.meldungen, { art: "verworfen", text: z.text }] : z.meldungen };
  }

  // r35 B3 — UNE VALEUR POSÉE D'UN COUP (coller, remplissage automatique du
  // navigateur, valeur posée par programme) n'est pas un mot en train de
  // naître : elle est entière. Elle est jugée tout de suite, comme le choix
  // dans la liste — sinon elle restait affichée sans jamais partir quand le
  // champ n'avait pas le focus (autofill) ou qu'on ne le quittait pas.
  if (art === "einsetzen") {
    const nach = feldSchritt(z, { art: "tippen", text: ereignis.text }, opt);
    if (nach.urteile > z.urteile || nach.text === nach.extern) return nach;
    if (nach.meldungen.length > z.meldungen.length) return nach;   // l'achèvement a déjà parlé (collision)
    return abschliessen(nach, nach.text, pruefen);
  }

  if (art === "aussen") {
    // La valeur venue du magasin (ou d'un collègue) n'est adoptée que hors
    // frappe : c'est la règle du `StabilesFeld` (24.07, n°423).
    const w = ereignis.wert == null ? "" : String(ereignis.wert);
    // PR-dispo-c-13 — HORS frappe : rien de neuf, le champ suit le magasin.
    // PENDANT la frappe : la valeur d'ailleurs ne touche pas au texte tapé
    // (règle du `StabilesFeld`), mais elle est RETENUE — sinon l'achèvement
    // comparait le texte au nouvel `extern` et écrasait sans savoir.
    if (!ereignis.hatFokus) return { ...z, extern: w, text: w, fremd: null };
    const fremd = w === z.extern ? z.fremd : { vorher: z.extern, jetzt: w };
    return { ...z, extern: w, text: z.text, fremd };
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

/** K11 23.12.2026 — Hält das Feld seinen Text gegen einen Wert von außen ? Un curseur posé n'est pas une frappe : seul un champ où l'on a
 *  TAPÉ garde son texte. Avant, tout champ au focus gardait l'ancien et le RENVOYAIT à la sortie par-dessus ce qu'un collègue venait
 *  d'écrire, sans un mot. Sans clé : décision COORD4 du 23.12, c'est une correction. */
export function feldHaelt(z, hatFokus) { return !!hatFokus && !!(z && z.getippt); }
