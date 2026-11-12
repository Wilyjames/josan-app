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
// 01.10.2026 · Wortlaut 293 — `nw-kunde-f`, `nw-vorlage-f`, `nw-material-neu`
// et `nw-material-add` ont quitté le panneau avec leurs gestes : le Kunde, la
// Vorlage et les numéros se saisissent au Baustellenkasten (ancres
// `kasten-auftrag.*`), le matériel se planifie au Kasten. Le même jour, sur la
// parole de le propriétaire (« c est la bas que tu devais mettre les infos
// complementaires »), ces champs reviennent au Schicht-Detail : la section
// `nw-kasten` monte le bloc `kasten-auftrag`, et `nw-kunde`, `nw-auftragnehmer`
// et `nw-kopf` (sa lecture seule) disparaissent avec lui.
export const NACHWEIS_ANKER = Object.freeze([
  "nw", "nw-kasten", "nw-material", "nw-material-tbl",
  "nw-team", "nw-team-tbl",
  "nw-meldung", "nw-meldung-bem", "nw-vorschau", "nw-vorschau-tbl",
  "nw-vorschau-sakra", "nw-vorschau-bemerkung", "nw-vorschau-kopf",
  "nw-vorschau-hinweis",
]);
