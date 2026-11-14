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

// ------------------------------------------------------------
//  P3 P38 (train 41) — LE PLAN NON ENVOYÉ, VU DU TÉLÉPHONE.
//  `read_from["plan:nicht_gesendet_signal"] = "an"`, AUS par défaut.
//
//  Depuis les dépliants (DispoFalte), la ligne « Plan senden » est REPLIÉE au
//  téléphone : son chiffre vit derrière un résumé qu'il faut penser à ouvrir,
//  et au téléphone personne ne l'ouvre. Deux gestes sous cette clé :
//   ① le dépliant s'ouvre SEUL quand quelqu'un attend (n > 0) ;
//   ② un signal « 📨 Plan noch nicht gesendet (n) » se monte en haut du
//      Wochenplan et renvoie à la ligne (ancre `plan.senden-zeile`).
//  Le chiffre du signal est celui de la ligne : même `planSendenLage`.
//
//  Reprise de m1/ba-02-plan-gesendet-1111 @2e4974398f (item 40b030c75c) :
//  les deux gestes et les deux ancres, pas son calcul — le `useSendeLage` de
//  la source ignore `mae:client` (waSicht, ausser) et rendrait au signal un
//  autre chiffre que la ligne.
// ------------------------------------------------------------

export const PLAN_SIGNAL_SCHALTER = "plan:nicht_gesendet_signal";

/** AUS dès que la lecture tombe : l'écran du 41, inchangé. */
export function planNichtGesendetSignalAn() {
  try { return schalterAn(PLAN_SIGNAL_SCHALTER) === true; } catch { return false; }
}
