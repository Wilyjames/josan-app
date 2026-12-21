// ============================================================
//  TAGESBERICHT · les cases de la colonne de contexte (Design TB.2 n° 15 et n° 16, clé tagesbericht:design).
//
//  « Mein Tagesbericht » (sa propre saisie, vue Tag, clé AN) pose dans la grille .tb-zwei des cases vides et passe
//  leurs nœuds DOM par ce contexte : { seit, josan } (un nœud, ou null tant que React ne l'a pas encore posé).
//  TagEditor y rend, par un portail, ce qui appartient au CONTEXTE mais vit de son état de saisie :
//   · josan — la carte du soir « Josan · Dein Tag » (n° 15) ;
//   · seit  — le bloc unique « Seit deinem letzten Bericht » et le panneau « Aus dem Cockpit » (n° 16).
//  Hors de ce contexte (clé AUS, lecture d'un autre, autres vues) : null — TagEditor rend tout à sa place d'hier.
//  Le portail ne change ni l'état ni les gestes : les mêmes composants, les mêmes props, le même arbre React.
// ============================================================
import { createContext, useContext } from "react";

export const KontextFachContext = createContext(null);

/** { seit, josan } sous la clé design (vue Tag, sa propre saisie), sinon null. */
export function useKontextFach() {
  return useContext(KontextFachContext);
}
