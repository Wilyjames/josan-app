// ============================================================
//  TUTORIAL INTÉGRÉ · RECULER ET LES FLÈCHES, PURS. (Revue du 11.11.2026.)
//
//  ① « ZURÜCK » NE DOIT JAMAIS ÊTRE UN BOUTON MORT. La visite saute les zones
//  qui ne sont plus visibles (refonte de l'écran, bloc replié). Quand toutes
//  les étapes AVANT l'étape courante ont disparu, « Zurück » restait actif
//  (il ne regardait que `index === 0`) : un toucher remettait l'étape 0
//  (invisible), que la surcouche sautait aussitôt pour revenir là où l'on
//  était. Le bouton ne faisait rien, sinon un clignement. Désormais l'étape
//  précédente se cherche, et sans elle « Zurück » est désactivé.
//
//  ② LES FLÈCHES N'AVALENT PLUS LES RACCOURCIS. Alt+← est « page précédente »
//  du navigateur, Ctrl/⌘+← sautent un mot, Maj+← sélectionne : la visite les
//  prenait pour « Zurück »/« Weiter » et empêchait le geste. Seule la flèche
//  nue avance ou recule, et jamais depuis un champ ou une zone éditable.
// ============================================================
import { gueltigerSchritt } from "../../lib/tutorial/seiten.js";

/** L'étape où « Zurück » mène depuis `index`, ou -1 s'il n'y en a aucune de visible. */
export function zurueckZiel(schritte, index, sichtbar) {
  return gueltigerSchritt(schritte, (Math.floor(+index) || 0) - 1, -1, sichtbar);
}

/** +1 (avancer), -1 (reculer) ou 0 (la touche appartient à quelqu'un d'autre). */
export function pfeilRichtung(e) {
  if (!e || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return 0;
  const t = e.target || null;
  const tag = String((t && t.tagName) || "").toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select" || (t && t.isContentEditable)) return 0;
  return e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
}
