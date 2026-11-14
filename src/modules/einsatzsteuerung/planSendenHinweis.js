// ============================================================
//  P3 P39 (train 41) — LA PHRASE D'AIDE DU BOUTON D'ENVOI.
//  `read_from["plan:senden_hinweis"] = "an"`, AUS par défaut : sans elle, la
//  ligne « Plan senden » est exactement celle d'hier.
//
//  Ce que la phrase dit, et pourquoi elle vaut une ligne d'écran : écrire le
//  plan ne prévient personne. L'écran comptait déjà les dettes (« n ont le
//  plan », « n changements non envoyés ») sans jamais nommer la CAUSE — que
//  la planification est silencieuse et que l'envoi est un geste. La phrase
//  nomme la cause, à côté du libellé.
//
//  Reprise de hotfix-plan-senden-ux @f3ed775a8f : la phrase et sa classe,
//  rien d'autre. Le composant de cette branche est l'ANCIEN bouton ; la ligne
//  d'aujourd'hui est un DispoFalte, et le reprendre serait un retour en arrière.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const PLAN_HINWEIS_SCHALTER = "plan:senden_hinweis";

/** Le texte, à un seul endroit : la phrase et le `title` ne peuvent pas diverger. */
export const PLAN_HINWEIS_SATZ = "Planen ist still — senden ist dein Klick";

/** AUS dès que la lecture tombe : une phrase d'aide ne vaut pas un risque. */
export function planSendenHinweisAn() {
  try { return schalterAn(PLAN_HINWEIS_SCHALTER) === true; } catch { return false; }
}
