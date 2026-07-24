// ============================================================
//  Règle d'adoption d'une valeur distante dans un champ en cours de saisie
//  (Wortlaut 24.07 : « quand on ecrit le nom du baustelle ou son adresse il
//  ya des bug .. les ecriture beugent »).
//
//  Deux exigences opposées à tenir ENSEMBLE :
//    · la frappe ne doit jamais être écrasée par l'écho retardé de notre
//      propre sauvegarde (c'est le bug constaté) ;
//    · la modification d'un COLLÈGUE doit continuer d'arriver (ne pas
//      refaire l'erreur du garde-fou a681253, qui avait coupé la synchro).
//  Logique pure — testable sans DOM.
// ============================================================

/** Faut-il remplacer l'affichage par la valeur venue de l'extérieur ? */
export function uebernehmen({ extern, letzteEmission, hatFokus }) {
  if (hatFokus) return false;                 // l'utilisateur écrit : intouchable
  return extern !== letzteEmission;           // sinon : c'est notre propre écho
}
