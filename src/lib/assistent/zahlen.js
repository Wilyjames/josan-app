// ============================================================
//  LOT K · LIRE UN NOMBRE, ET DIRE QUAND IL N'Y EN A PAS.
//
//  POURQUOI CE FICHIER EXISTE, et c'est un défaut trouvé le 02.10.2026 dans
//  mes trois verbes à la fois. Chacun portait sa propre copie de
//
//      const zahl = (x) => (Number.isFinite(+x) ? +x : null);
//
//  et cette ligne rend ZÉRO pour `null`, parce que `+null === 0`. Elle rend
//  aussi zéro pour `""`, pour `" "`, pour `[]` et pour `false`, et un pour
//  `true`. Dans `anomalien.js`, un point écrit `{ gemessen: true, wert: null }`
//  passait donc le filtre « lu » et entrait dans la médiane comme un zéro :
//  exactement le défaut que ces modules existent pour empêcher, posé par la
//  fonction la plus courte des trois fichiers.
//
//  TROIS COPIES DE LA MÊME RÈGLE FINISSENT PAR DIVERGER, et celle-ci avait
//  divergé de son intention dès la première. Elle vit donc ici, une fois.
//
//  CE QU'ELLE REFUSE, et chaque refus a sa raison :
//   · `null` et `undefined` : rien n'a été lu. C'est le cas qui a tout causé.
//   · une chaîne vide ou blanche : un champ qu'on n'a pas rempli n'est pas un
//     zéro, c'est un champ vide.
//   · un booléen : `true` ne vaut pas une heure, ni `false` zéro euro.
//   · un tableau, un objet, une date : `+[]` vaut zéro et `+[7]` vaut sept,
//     ce qui ferait d'une liste vide un zéro et d'une liste d'un élément sa
//     valeur. Personne n'écrit cela exprès ; c'est pourquoi il faut le refuser.
//
//  CE QU'ELLE ACCEPTE : un nombre fini, et une chaîne non vide qui se lit comme
//  un nombre fini. `NaN` et les infinis sont des refus, pas des valeurs.
// ============================================================

/**
 *  Le nombre porté par `x`, ou `null` quand il n'y en a pas.
 *  `null` veut dire « pas de nombre ici », jamais « zéro ».
 */
export function zahl(x) {
  if (typeof x === "number") return Number.isFinite(x) ? x : null;
  if (typeof x === "string") {
    const t = x.trim();
    if (!t) return null;
    const n = +t;
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/** Le texte porté par `x`, élagué, ou la chaîne vide. */
export function txt(x) {
  return typeof x === "string" ? x.trim() : "";
}

/**
 *  Le nombre, ou zéro quand il n'y en a pas — à n'employer QUE là où le zéro
 *  est la vérité (un compteur de choses absentes), jamais pour une mesure.
 *  Nommé pour que l'intention soit lisible à l'appel : `zahlOder0` dit qu'on a
 *  choisi le zéro, là où `zahl(x) || 0` le choisissait sans le dire.
 */
export function zahlOder0(x) {
  const n = zahl(x);
  return n === null ? 0 : n;
}
