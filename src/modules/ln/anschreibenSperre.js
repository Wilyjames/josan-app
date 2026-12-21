// ============================================================
//  T44 · 41 P78 — « SAKRA ANSCHREIBEN » SOUS LECTURE SEULE.
//
//  LNView dit d'elle-même : « Le refus qui parle, posé en tête de chacune des
//  SEPT écritures ». Il y en a huit. La huitième, `sakraAn`, ne touche pas au
//  plan : elle pousse un message dans la boîte de collègues réels. C'est la
//  seule écriture de la vue qui sorte de l'écran, et c'est justement celle
//  qui n'avait pas de tête de refus.
//
//  Ce qui part vers quelqu'un ne se referme pas sans interrupteur : la clé
//  `ln:anschreiben_sperre` est livrée ÉTEINTE. Sous AUS, `anschreibenGesperrt`
//  rend `false` quoi qu'il arrive — l'écran d'aujourd'hui, au bit près.
//
//  La clé ne cadenasse PAS l'envoi en général : elle ne mord que sur une
//  session en lecture seule. Qui a le droit d'écrire continue d'écrire.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LN_ANSCHREIBEN_SPERRE_SCHALTER = "ln:anschreiben_sperre";

export function anschreibenSperreAn() {
  try { return schalterAn(LN_ANSCHREIBEN_SPERRE_SCHALTER) === true; } catch { return false; }
}

/** Rend `true` s'il faut REFUSER l'envoi — donc jamais sous AUS, et jamais
 *  pour une session qui a le droit d'écrire. Un `nurLesen` qui n'est pas un
 *  vrai `true` (undefined, "ja", 1) ne ferme rien : la garde doit être sûre
 *  de la lecture seule avant de retirer un bouton à quelqu'un. */
export function anschreibenGesperrt(nurLesen) {
  try { return anschreibenSperreAn() === true && nurLesen === true; } catch { return false; }
}
