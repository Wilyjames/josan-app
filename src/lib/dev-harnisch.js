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

// ------------------------------------------------------------
//  01.10.2026 · clause 301 — LE SÉLECTEUR MONTRAIT QUINZE PORTES ET N'EN
//  TENAIT QU'UNE.
//
//  MESURÉ AU NAVIGATEUR, sous `?dev=dispo`, avant une ligne de code : le
//  sélecteur de rôle de la démonstration propose les quinze profils ; en
//  cliquer un le laisse sur « Administrator », avec ses soixante-trois vues.
//  Vérifié sur DEUX profils, « Qualitätsmanagement » et « Teamleiter » : ce
//  n'est le manque d'aucun profil en particulier, le sélecteur n'en tient
//  aucun.
//
//  LA CAUSE, remontée à sa source. Le compte fabriqué ici ne portait qu'un
//  `drole`, donc `droleListe` rendait `["master"]` (exécuté, pas lu de tête).
//  Le sélecteur, lui, propose `["master", ...DROLE_ORDER]`. Entre les deux,
//  l'effet de App.jsx qui relâche un profil absent du compte reposait
//  `droleList[0]` : quatorze portes sur quinze rebondissaient.
//
//  CE QUI NE CHANGE PAS, et c'est l'essentiel : la règle de App.jsx reste
//  intacte. Elle est JUSTE — un profil qui n'est pas au compte ne doit pas
//  tenir. C'est le COMPTE DE RECETTE qui cesse de promettre quatorze portes
//  qu'il n'ouvre pas. Aucun compte réel n'est touché, et la liste ne franchit
//  pas la garde : en production `harnischKonto` rend `null` avant d'arriver
//  ici, ce que le banc n°155 tient URL par URL.
//
//  LA LISTE N'EST PAS RECOPIÉE. `DROLE_ORDER` est la seule table des profils
//  de la maison ; une seconde liste écrite ici aurait divergé au quinzième
//  profil, exactement comme la liste de la matrice l'a fait ce matin.
// ------------------------------------------------------------
import { DROLE_ORDER } from "./roles.js";

/** Les profils que le compte de recette porte : le Master, puis l'ordre de la
 *  maison. Figée pour qu'un appelant ne puisse pas l'allonger en place. */
export const HARNISCH_PROFILE = Object.freeze(["master", ...DROLE_ORDER]);

/** 14.10.2026 · n°487 — L'IDENTIFIANT DU COMPTE DE RECETTE.
 *
 *  Le harnais ne passe par aucune session : il n'a donc pas d'`auth.users.id`
 *  à reprendre. Sans un identifiant à lui, `glockeWer.kontoId` restait `null`
 *  sous `?dev=dispo`, et la démo TAISAIT justement les avis `konto:<id>`
 *  (Q21) qu'on veut pouvoir montrer — une démo muette fait passer un geste
 *  manquant pour un geste absent du produit.
 *
 *  Il est écrit en toutes lettres plutôt qu'en faux uuid : personne ne doit
 *  pouvoir le confondre avec un compte réel s'il apparaît dans une trace.
 *  `?kid=` permet d'en jouer deux à la suite (deux destinataires distincts).
 */
export const HARNISCH_KONTO_ID = "dev-konto-dispo";

/** Le harnais de recette (`?dev=`, `?demo=`) fabrique un compte SANS session.
 *  Il n'existe donc qu'en développement local. En production, la seule porte
 *  est AuthGate.
 *
 *  @param {string} suche       la chaîne de recherche (`location.search`)
 *  @param {boolean} istEntwicklung  `import.meta.env.DEV`
 *  @returns {{role:string, id?:string, drole?:string, email?:string,
 *             mitarbeiter_id?:string, __devDemo:true}|null} le compte
 *           fabriqué, ou null — aucune porte.
 */
export function harnischKonto(suche, istEntwicklung) {
  if (!istEntwicklung) return null;
  let p;
  try { p = new URLSearchParams(suche || ""); } catch { return null; }
  const wahl = p.get("dev") || p.get("demo");
  if (wahl === "dispo")
    // 13.10.2026 — la double casquette (Dimitri, Nya, Arthur) : `mid` relie
    // aussi le compte de recette Disposition à une fiche, pour jouer la tuile
    // « ma fiche » de « Profil wählen » sans compte réel. Absent = comme avant.
    return { role: "disposition", id: p.get("kid") || HARNISCH_KONTO_ID,
      drole: "master", droles: HARNISCH_PROFILE,
      email: "master@josan.local", mitarbeiter_id: p.get("mid") || null, __devDemo: true };
  if (wahl === "ma")
    return { role: "mitarbeiter", mitarbeiter_id: p.get("mid") || "", __devDemo: true };
  return null;
}

/** 14.10.2026 · URGENCE (le propriétaire) — le monde que la porte aurait lié à la
 *  session (onglet « Mitarbeiter » / « Disposition »), joué sans porte :
 *  `&welt=ma` ou `&welt=dispo`. Absent = le monde du rôle, comme une session
 *  ouverte avant la règle. Rien de plus : le harnais ne refuse personne, il
 *  montre ce que l'app fait du monde qu'on lui donne. */
export function harnischWelt(suche) {
  let p;
  try { p = new URLSearchParams(suche || ""); } catch { return null; }
  const w = p.get("welt");
  if (w === "ma" || w === "mitarbeiter") return "mitarbeiter";
  if (w === "dispo" || w === "disposition") return "disposition";
  return null;
}
