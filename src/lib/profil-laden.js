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

// ------------------------------------------------------------
//  TEST 8 · DÉFAUT n°165 — L'ACCUSATION ÉTAIT LA BRANCHE PAR DÉFAUT.
//
//  Le n°57 avait créé les trois faits ci-dessus. L'écran n'en gardait que le
//  profil : « fehler » et « kein_profil » y arrivaient tous les deux sous la
//  forme d'un profil nul, et l'écran redevinait lequel des deux à partir d'un
//  second état — l'erreur de lecture — tenu à part. Deux états à garder
//  d'accord, c'est un état de trop.
//
//  Mesuré en production le 15.08, réseau coupé, session master valide :
//  le jeton se rafraîchit, l'événement d'authentification oublie l'erreur de
//  lecture, et pendant que la nouvelle requête part, l'écran tombe sur sa
//  DERNIÈRE branche — « Konto noch nicht freigeschaltet. Bitte wende dich an
//  die Disposition. » Le compte était intact ; c'est le câble qui manquait.
//
//  La règle : accuser exige un fait ÉTABLI. « Je ne sais pas encore » et
//  « je n'ai pas pu demander » ne sont pas « tu n'as pas le droit ».
// ------------------------------------------------------------

/** Ce que devient l'état quand une session ARRIVE — connexion, mais AUSSI
 *  rafraîchissement automatique du jeton, toutes les heures, en pleine
 *  session. Deux exigences opposées, et les deux comptent :
 *    · on ne traverse JAMAIS un tel événement en gardant un fait négatif
 *      (« pas de rôle », « pas de réseau ») : il date d'avant, on redemande ;
 *    · on ne démonte PAS l'application pour un profil déjà établi — sinon
 *      l'écran clignote et la saisie en cours part avec lui.
 *  @returns {"laedt"|"ok"} */
export function zustandBeiNeuerSitzung(zustand) {
  return zustand === "ok" ? "ok" : "laedt";
}

// ------------------------------------------------------------
//  TEST/RETEST P0 · DÉFAUT n°338 — LE DÉPART SUBI SE TAISAIT.
//
//  Le jeton d'accès vit UNE HEURE (mesuré en production le 22.08 :
//  iat → exp = 3600 s). Quand son renouvellement échoue, la session
//  tombe TOUTE SEULE, sans le moindre geste. L'écran repassait alors
//  par son accueil — « Willkommen zurück. » — mot pour mot celui d'une
//  première visite : la personne, en pleine saisie, se retrouvait devant
//  un formulaire de connexion et devait deviner pourquoi.
//
//  L'événement portait le fait (`SIGNED_OUT`) et personne ne le lisait :
//  famille (ii). Mais l'annonce ne peut pas être inconditionnelle, et
//  c'est TOUT le contenu de cette règle :
//    · un départ VOULU (bouton « Abmelden », sortie du mode recovery) se
//      passe d'explication — la personne vient de le demander ;
//    · un visiteur qui arrive pour la PREMIÈRE fois ne s'est jamais
//      connecté : lui annoncer une session expirée serait un mensonge,
//      et le symétrique exact du défaut qu'on répare.
//
//  Elle vit ici, sans import, pour la même raison que ses deux voisines :
//  une règle qu'un test ne peut pas lire est une règle que personne ne
//  relit.
// ------------------------------------------------------------

/** Ce que l'écran DIT quand une session se termine.
 *  @returns {"nichts"|"abgelaufen"} */
export function abmeldungAnzeige({ gewollt = false, sitzungWarDa = false } = {}) {
  if (!sitzungWarDa) return "nichts";   // jamais connecté ici : rien à raconter
  if (gewollt) return "nichts";         // départ demandé : la personne le sait déjà
  return "abgelaufen";
}

/** Ce que l'écran doit montrer, à partir du SEUL fait établi.
 *  @returns {"login"|"laedt"|"netz"|"kein_zugang"|"app"} */
export function authAnzeige({ session = null, zustand = "laedt", profil = null } = {}) {
  if (!session) return "login";
  if (zustand === "fehler") return "netz";
  if (zustand === "kein_profil") return "kein_zugang";
  // Le serveur a répondu ET dit ce compte inactif : c'est un fait, lui aussi.
  if (zustand === "ok" && profil && profil.aktiv === false) return "kein_zugang";
  if (zustand === "ok" && profil) return "app";
  // Tout le reste — « laedt », un état inconnu, un profil manquant sans
  // réponse du serveur — se dit « je demande », jamais « tu n'as pas le droit ».
  return "laedt";
}
