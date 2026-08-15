// ------------------------------------------------------------
//  Campagne TEST-ULTIME · TEST 2 — DÉFAUT n°155 — UN PARAMÈTRE D'URL
//  N'ACCORDE PAS UN RÔLE.
//
//  main.jsx lisait DEUX paramètres jumeaux, et n'en gardait qu'un :
//      const dev  = import.meta.env.DEV ? params.get("dev") : null;   // gardé
//      const demo = params.get("demo");                               // NON gardé
//  Le drapeau d'environnement existait, il était lu deux lignes plus haut
//  pour le frère jumeau — et ignoré ici. Mesuré en production le 15.08 :
//  https://josan-cockpit.de/?demo=dispo ouvrait le cockpit COMPLET en rôle
//  `master`, sans session, sans mot de passe, écran de choix de profil sauté.
//
//  LA PORTÉE N'EST PAS « UN ÉCRAN VISIBLE ». Le compte fabriqué porte
//  `drole: "master"`, et toute garde de la forme « rôle === master » tombe
//  avec lui — `saatSichtbar` (einsatzsteuerung/saat.js), qui décide qui peut
//  semer dans le plan de la semaine, se contentait alors du paramètre. Seule
//  l'étanchéité du mode démo (sGet/sSet en mémoire) a limité les dégâts : les
//  données affichées venaient de demoData.js, jamais du KV de l'équipe.
//
//  Le commentaire de main.jsx disait déjà la règle, trois lignes avant de la
//  violer : « La démo en PRODUCTION s'active depuis l'app elle-même
//  (Stammdaten → Demo-Modus starten) — pas depuis l'écran de connexion. »
//
//  La règle vit ICI, sans aucun import, et prend l'environnement EN ARGUMENT
//  — même raison que `saatSichtbar` : les bancs de ce dépôt tournent sans DOM
//  et sans build Vite. Une garde qui ne se vérifie qu'au navigateur est une
//  garde qui ne se vérifiera pas.
// ------------------------------------------------------------

/** Le harnais de recette (`?dev=`, `?demo=`) fabrique un compte SANS session.
 *  Il n'existe donc qu'en développement local. En production, la seule porte
 *  est AuthGate.
 *
 *  @param {string} suche       la chaîne de recherche (`location.search`)
 *  @param {boolean} istEntwicklung  `import.meta.env.DEV`
 *  @returns {{role:string, drole?:string, email?:string, mitarbeiter_id?:string,
 *             __devDemo:true}|null} le compte fabriqué, ou null — aucune porte.
 */
export function harnischKonto(suche, istEntwicklung) {
  if (!istEntwicklung) return null;
  let p;
  try { p = new URLSearchParams(suche || ""); } catch { return null; }
  const wahl = p.get("dev") || p.get("demo");
  if (wahl === "dispo")
    return { role: "disposition", drole: "master", email: "master@josan.local", __devDemo: true };
  if (wahl === "ma")
    return { role: "mitarbeiter", mitarbeiter_id: p.get("mid") || "", __devDemo: true };
  return null;
}
