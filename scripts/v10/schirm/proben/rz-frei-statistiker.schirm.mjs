// ============================================================
//  LAUF 3 · 08.10.2026 — LE RECOURS DU STATISTIKER : TROIS RECETTES NOMMEES,
//  ET AUCUN RECOURS GENERAL.
//
//  Le Statistiker avait depuis le 11.09 trois recettes ecrites pour trois
//  lignes precises (`rz-frei-statistiker-umlage`, `-defizit`, `-erloes`), et
//  les trois motifs qui les atteignent sont dans `FAMILIEN`. Mais aucun
//  recours general : ses 21 autres gestes du Drehbuch v3 — la Wirtschaft a
//  trois niveaux d'Erlos, la Kostenzuordnung, la Rentabilitat par Baustelle,
//  les maillons de T3 et de T10 — sortaient « frei » sans aucun pas.
//
//  LE NOM N'EST PAS UN HASARD : `rz-frei-statistiker` est le recours GENERAL,
//  les trois `rz-frei-statistiker-<cas>` restent les recettes NOMMEES, et le
//  joueur essaie toujours un motif nomme avant un recours. Aucune des trois
//  n'est touchee ici.
//
//  Un verdict de lecture, et il le dit : voir _vt2609-l3-anker.mjs.
// ============================================================
import { recoursParAnker } from "./_vt2609-l3-anker.mjs";

export const probe = recoursParAnker({
  nom: "rz-frei-statistiker",
  origine: "LAUF 3 · recours general du profil statistiker (concept §9 phase 0 point 5)",
  // Le Statistiker affecte apres que les couts du jour existent (concept §8
  // point 7, lecon §7.18 du LAUF 2) : sa vague est la derniere de la journee.
  stunde: "18:00",
});
