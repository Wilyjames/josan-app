// ============================================================
//  Planspiel 1215 · H2 GESTEN — qui RÈGLE (règle de la Chefin, 15.12.2026).
//  Tous les profils VOIENT. Seuls l'Administrator (master) et la Geschäftsführung (chefin) RÈGLENT, et seulement s'ils ont
//  AUSSI le droit du geste existant, lu par l'hôte dans la réponse du serveur (le droit serveur gagne toujours).
//  PUR : ni React, ni réseau, ni horloge.
// ============================================================

import { planspielRechteAn } from "../../../lib/planspielRecht1223.js";

/** Les deux profils qui règlent dans le Planspiel. */
export const LEITUNG = Object.freeze(["master", "chefin"]);

/** Le texte d'un profil qui n'est ni Administrator ni Geschäftsführung (lecture seule). */
export const NUR_LESEN = "Das stellen nur die Geschäftsführung und der Administrator ein.";

/**
 * Clé planspiel:rechte_1223 AN : le droit que le serveur a rendu suffit (il compte lui-même les profils du compte).
 * Vrai seulement si le profil est dans LEITUNG, dans `profile` (le geste peut être plus étroit, ex. chefin seule),
 * et si le droit lu chez le serveur (`rechte[recht]`) vaut exactement true. Tout le reste : false (lecture seule).
 */
export function darfRegeln(profil, rechte, recht, profile = LEITUNG) {
  if (planspielRechteAn()) return typeof profil === "string" && !!rechte && typeof rechte === "object" && rechte[recht] === true;
  if (typeof profil !== "string" || !LEITUNG.includes(profil) || !profile.includes(profil)) return false;
  return !!rechte && typeof rechte === "object" && rechte[recht] === true;
}

/** La réponse d'un refus local (aucun appel n'est parti). Même forme que les portes de l'app : { fehler, code }. */
export const lokalNein = (code, text) => ({ fehler: true, code, text, lokal: true });
