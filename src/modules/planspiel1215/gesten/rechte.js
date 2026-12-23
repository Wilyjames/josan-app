// ============================================================
//  Planspiel 1215 · H2 GESTEN — qui RÈGLE (règle de la Chefin, 15.12.2026).
//  Tous les profils VOIENT. Seuls l'Administrator (master) et la Geschäftsführung (chefin) RÈGLENT, et seulement s'ils ont
//  AUSSI le droit du geste existant, lu par l'hôte dans la réponse du serveur (le droit serveur gagne toujours).
//  PUR : ni React, ni réseau, ni horloge.
// ============================================================

/** Les deux profils qui règlent dans le Planspiel. */
export const LEITUNG = Object.freeze(["master", "chefin"]);

/** Le texte d'un profil qui n'est ni Administrator ni Geschäftsführung (lecture seule). */
export const NUR_LESEN = "Das stellen nur die Geschäftsführung und der Administrator ein.";

/**
 * Vrai seulement si le profil est dans LEITUNG, dans `profile` (le geste peut être plus étroit, ex. chefin seule),
 * et si le droit lu chez le serveur (`rechte[recht]`) vaut exactement true. Tout le reste : false (lecture seule).
 */
export function darfRegeln(profil, rechte, recht, profile = LEITUNG) {
  if (rechte && rechte.serverUrteil1223 === true) return rechte[recht] === true;   // RECHTE-1223 : la clé AN, le serveur dit seul qui règle (tief : Administrator ; einstellen : selon « Planspiel: Wer darf was? »)
  if (typeof profil !== "string" || !LEITUNG.includes(profil) || !profile.includes(profil)) return false;
  return !!rechte && typeof rechte === "object" && rechte[recht] === true;
}

import { TIEFE_SATZ } from "../../planspielFassung/regeln/tiefe.js";
/** RECHTE-1223 : la phrase du refus. Clé AN : elle nomme l'Administrator ; AUS : la phrase d'hier (`alt`). */
export const neinSatz = (rechte, alt, tiefe = "tief") => (rechte && rechte.serverUrteil1223 === true ? TIEFE_SATZ[tiefe] : alt);

/** La réponse d'un refus local (aucun appel n'est parti). Même forme que les portes de l'app : { fehler, code }. */
export const lokalNein = (code, text) => ({ fehler: true, code, text, lokal: true });
