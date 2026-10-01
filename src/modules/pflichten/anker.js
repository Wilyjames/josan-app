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
  "pflichten.offen",       // les décisions que le §16 laisse à Wilfrid
  "pflichten.nicht-gemessen", // la ligne qui remplace la liste quand rien n'a répondu
]);

/** Le préfixe d'une ancre de ligne, suivi de son rang. */
export const PFLICHTEN_ZEILE_ANKER = "pflichten.zeile-";
export const PFLICHTEN_GESTE_ANKER = "pflichten.geste-";
