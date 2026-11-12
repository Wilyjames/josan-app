// ============================================================
//  LES ANCRES DE LA LECTURE « DECKUNG » — Wortlaut 232 et 274.
//
//  01.10.2026, mission S1. Le concept « Josan, une entreprise vivante »,
//  VERSION 1, §5 demande une lecture de couverture par objet et par période ;
//  la mission demande qu'elle vive DANS l'écran qui porte déjà la complétude,
//  et non dans un écran neuf. Elle vit donc dans le dossier du Mitarbeiter de
//  la Verwaltung (`VerwaltungBereich.jsx`), juste sous la Funktions-Lage, et
//  elle porte ces ancres-là.
//
//  CE FICHIER EST A PART POUR LA RAISON DE `nachweisAnker.js` :
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant. Le composant et le banc CITENT cette
//  liste — une seule liste, deux lecteurs.
//
//  LA FORME D'UN NOM : `pflichten.<zone ou geste>`, en minuscules, séparé par
//  un point, comme `phasec.*` et `ln.*`. Le préfixe EST la lecture.
//
//  LE DÉCLENCHEUR EXISTE. `src/modules/pflichten/__tests__/` rend la lecture et
//  croise les deux sens : toute ancre déclarée ici est vraiment peinte, et
//  toute ancre peinte est déclarée ici. Une ancre n'est pas une preuve d'écran,
//  c'est une PRISE ; la preuve d'écran reste due.
// ============================================================

/** Les ancres FIXES — celles qui ne dépendent d'aucune ligne. Les ancres
 *  indexées (`pflichten.zeile-0`, `pflichten.geste-0`) naissent avec leur
 *  ligne ; le banc les mesure à part, sur un monde qui en porte. */
export const PFLICHTEN_ANKER = Object.freeze([
  "pflichten.deckung",     // le bloc entier
  "pflichten.kopf",        // le titre et le score (périmètre, inconnues, blocages)
  "pflichten.liste",       // la liste des obligations
  "pflichten.grenzen",     // les limites de la lecture (source muette, catalogue absent)
  "pflichten.offen",       // les décisions que le §16 laisse à le propriétaire
  "pflichten.nicht-gemessen", // la ligne qui remplace la liste quand rien n'a répondu
]);

/** Le préfixe d'une ancre de ligne, suivi de son rang.
 *
 *  IL EST ÉCRIT DEUX FOIS, ET C'EST VOULU. Le composant pose le littéral
 *  (`data-anker={"pflichten.zeile-" + i}`), parce que le juge du registre
 *  (`src/__tests__/schirme-nach-abbildung.test.js`) exige de retrouver le
 *  préfixe DANS le fichier de l'écran : un gabarit composé depuis une constante
 *  importée serait invisible à son `grep`, et le registre promettrait une prise
 *  que rien ne prouve. C'est la même convention que
 *  `ln-postfach.achse-` (`LnPostfach.jsx`, l. 598).
 *
 *  La copie est GARDÉE : le banc de rendu croise ces deux constantes avec les
 *  littéraux de la source, et rougit le jour où l'une des deux bouge seule.
 *
 *  `pflichten.wirt` N'EST PAS DANS LA LISTE DU DESSUS. C'est l'ancre de la
 *  PORTE, posée par l'hôte (`VerwaltungBereich.jsx`) et non par cette lecture :
 *  le juge du registre interdit qu'une même ancre serve des deux côtés, et il a
 *  raison — on ne saurait plus si une recette a ouvert l'écran ou l'a lu. */
export const PFLICHTEN_ZEILE_ANKER = "pflichten.zeile-";
export const PFLICHTEN_GESTE_ANKER = "pflichten.geste-";
export const PFLICHTEN_WIRT_ANKER = "pflichten.wirt";
