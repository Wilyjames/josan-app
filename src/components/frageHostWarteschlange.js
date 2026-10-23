// ============================================================
//  BUGS-947 · L02 · JOSAN-V2-F22 — LA FILE DE `FrageHost`, SANS REACT.
//
//  LE FAIT. `FrageHost` rendait la question de tête et répondait ainsi :
//
//      const antworten = (ja, freitext) => {
//        setListe((l) => l.slice(1));
//        try { aktuelle.aufloesen(ja, freitext); } catch {}
//      };
//
//  Deux gestes coup sur coup — un double clic sur « OK », ou Échap pendant
//  que le doigt touche encore le bouton — appellent `antworten` DEUX fois
//  avec la MÊME question de tête : React n'a pas encore rendu, `aktuelle`
//  n'a donc pas bougé. Le réducteur, lui, tourne deux fois : `l.slice(1)`
//  retire DEUX entrées. La seconde question part donc sans que personne ne
//  l'ait lue, et sa promesse n'est jamais résolue — l'appelant qui écrit
//  `if (!await frage({…})) return;` reste suspendu pour de bon. C'est
//  exactement le blocage silencieux que l'en-tête de `FrageHost` dit vouloir
//  éviter, et que son code ne garantissait pas.
//
//  LA RÈGLE, EN DEUX FAITS SÉPARÉS :
//   ① on retire la question PAR IDENTITÉ, et seulement si elle est encore en
//      tête : un second appel sur la même question ne retire plus rien ;
//   ② on ne répond QU'UNE FOIS par question — le drapeau vit sur l'entrée,
//      donc il survit au rendu suivant, là où un `useRef` du composant ne
//      distinguerait pas deux questions.
//
//  POURQUOI DANS SON PROPRE FICHIER. Un fichier de composant qui exporte
//  aussi une fonction perd le rechargement à chaud, et la maison le refuse
//  au lint (voir `bestaetigenLabel.js`, `leserGeometrie.js`). Et ce dépôt n'a
//  ni jsdom ni testing-library : une règle laissée dans le corps du composant
//  serait INJOUABLE — c'est la leçon écrite en tête de
//  `lib/sessionMeldungen.js`.
// ============================================================

/** La file sans cette question — par IDENTITÉ, et seulement si elle est en
 *  tête. Deux appels de suite avec la même entrée n'en retirent qu'une.
 *  La file rendue est la MÊME référence quand rien ne bouge : React n'a
 *  alors aucun rendu à refaire. */
export function warteschlangeOhne(liste, eintrag) {
  const l = Array.isArray(liste) ? liste : [];
  return l.length > 0 && l[0] === eintrag ? l.slice(1) : l;
}

/** Répond à cette question, UNE SEULE FOIS.
 *  Rend `true` si c'est bien cet appel qui a répondu, `false` si la question
 *  était déjà honorée (second clic) ou absente.
 *  L'appelant disparu ne fait pas tomber l'hôte : la promesse n'a plus de
 *  destinataire, il n'y a rien à faire. */
export function einmalAufloesen(eintrag, ja, freitext) {
  if (!eintrag || eintrag.beantwortet) return false;
  eintrag.beantwortet = true;
  try { eintrag.aufloesen(ja, freitext); }
  catch { /* l'appelant a disparu — rien à faire */ }
  return true;
}
