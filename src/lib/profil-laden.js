// ------------------------------------------------------------
//  Test final 11.08 · DÉFAUT n°57 — LE RÉSEAU NE DOIT PAS SE FAIRE PASSER
//  POUR UN COMPTE.
//
//  `if (error || !data) setProfile(null)` confondait DEUX faits opposés :
//    · la requête a RÉUSSI et ne renvoie aucune ligne → le compte n'a
//      effectivement pas de rôle. « Adresse-toi à la Disposition » est juste ;
//    · la requête a ÉCHOUÉ (réseau coupé, base injoignable, délai dépassé) →
//      on ne sait RIEN du compte. Le rôle est peut-être parfaitement en place.
//
//  Mesuré en production le 11.08 : réseau coupé, l'app affirmait
//  « Konto noch nicht freigeschaltet — wende dich an die Disposition ». Le
//  Mitarbeiter appelle la Disposition, qui ne trouve rien : il n'y a rien à
//  trouver. Même famille que le n°55 — le message est affirmatif, et il est faux.
//
//  La règle vit ICI, sans aucun import : un test doit pouvoir la lire sans
//  monter le client Supabase ni un DOM. Une règle qu'un test ne peut pas lire
//  est une règle que personne ne relit.
// ------------------------------------------------------------

/** Trois faits, trois issues — ÉCHEC n'est jamais ABSENCE.
 *  @returns {{zustand:"fehler"|"kein_profil"|"ok", profil:object|null}} */
export function profilLadeErgebnis({ error = null, data = null } = {}) {
  if (error) return { zustand: "fehler", profil: null };
  if (!data) return { zustand: "kein_profil", profil: null };
  return { zustand: "ok", profil: data };
}
