// ============================================================
//  nachweisAnker.js — LES ANCRES DU PANNEAU DOCUMENTAIRE.
//
//  29.09.2026, mission S1 (clause 232 : « tout écran que tu livres porte des
//  ancres stables »). Chaque zone et chaque geste de `NachweisPanel.jsx` porte
//  un `data-anker`, et la recette du registre des 191 pages (F7) vise CES
//  noms, jamais une position — une position bouge au premier champ ajouté.
//
//  POURQUOI UN FICHIER A PART. La liste vivait d'abord dans le composant, et
//  `react-refresh/only-export-components` avait raison de refuser : un fichier
//  qui exporte autre chose qu'un composant casse le rechargement a chaud de
//  tout le module. Elle vit donc ici, a cote de `zusatz.js`, et le composant
//  comme le banc la CITENT — une seule liste, deux lecteurs.
//
//  CE N EST PAS UNE DECORATION. Le banc `s1.nachweis-schirm` verifie que
//  CHACUNE de ces ancres existe vraiment dans le HTML rendu. Une ancre
//  ajoutee ici sans etre posee dans l'ecran fait rougir le banc ; une ancre
//  retiree de l'ecran sans etre retiree d'ici aussi.
// ============================================================

/** Les ancres FIXES : celles qui ne dependent d'aucune ligne. Les ancres
 *  indexees (`nw-material-z0`, `nw-sakra-0`, `nw-buchstabe-0`,
 *  `nw-meldung-0`…) n'y sont pas, parce qu'elles naissent avec leur ligne ;
 *  le banc les mesure a part, sur un monde qui en porte. */
export const NACHWEIS_ANKER = Object.freeze([
  "nw", "nw-kunde", "nw-kunde-f", "nw-vorlage-f", "nw-auftragnehmer",
  "nw-kopf", "nw-kopf-buendel", "nw-material", "nw-material-tbl",
  "nw-material-neu", "nw-material-add", "nw-team", "nw-team-tbl",
  "nw-meldung", "nw-meldung-bem", "nw-vorschau", "nw-vorschau-tbl",
  "nw-vorschau-sakra", "nw-vorschau-bemerkung", "nw-vorschau-kopf",
  "nw-vorschau-hinweis",
]);
