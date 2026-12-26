// ============================================================
//  06.09.2026 — QUI A FAIT QUOI : LE « QUI » EST UN HOMME, PAS UNE BOÎTE
//  AUX LETTRES.
//
//  ORDRE DE PROPRIETAIRE (03 h 40), mot à mot : « qui (nom de la personne,
//  jamais une adresse e-mail seule : si la ligne ne porte qu'un e-mail,
//  montre le nom devant et l'e-mail en petit) ».
//
//  LE FAIT, ÉCRIT NOIR SUR BLANC DANS UN BANC EXISTANT. Le n°128
//  (`n128-audit-tient-debout.test.js`, ①) éprouve le cas qui a cassé la
//  production, et sa valeur d'épreuve est celle-ci :
//      personText({ name: "ma-4@example.invalid", rolle: "master" })
//        → "ma-4@example.invalid"
//  Le journal est append-only : cette entrée-là restera. L'écran qui prouve
//  « qui a fait quoi » nommait donc une adresse là où il doit nommer un
//  homme — et deux lignes du même auteur, l'une signée de son nom, l'autre
//  de son adresse, ne se lisaient pas comme lui.
//
//  ON NE RÉÉCRIT RIEN — ON LIT. La règle ne s'arme que sur une adresse
//  SEULE : un vrai nom passe intact, un nom qui contient une adresse
//  passe intact, une chaîne vide reste vide. L'adresse n'est pas jetée,
//  elle descend d'un cran (rendue en petit, à côté du nom).
//
//  CE FICHIER EST ICI ET NON DANS L'ÉCRAN — leçon de `csv.js` (KONF2) :
//  une règle enfermée dans un composant qui ne montre ses lignes qu'après
//  deux effets asynchrones n'a pour preuve possible que « code lu ». Ici
//  un banc l'APPELLE.
//
//  Comme `personText` (n°128), ces deux fonctions ne tombent JAMAIS :
//  elles rendent une chaîne, quoi qu'on leur passe.
// ============================================================

/** Une adresse SEULE — rien devant, rien derrière, une seule arobase. */
const NUR_MAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** La chaîne porte-t-elle une adresse et rien d'autre ? */
export function istNurMail(text) {
  return NUR_MAIL.test(String(text == null ? "" : text).trim());
}

/**
 * LE NOM À METTRE DEVANT.
 *
 * Un nom véritable est rendu tel qu'il est écrit. Une adresse seule donne
 * ce qui précède l'arobase, coupé sur les séparateurs usuels (point,
 * souligné, tiret, plus) et remis en capitales initiales :
 *      "ma-4@example.invalid"      → "Ma 4"
 *      "kevin.braun@josan.de"     → "Kevin Braun"
 *      "n.roth+verlauf@josan.de"  → "N Roth Verlauf"
 * Si la partie locale ne laisse rien de lisible (que des séparateurs),
 * l'adresse entière reste affichée : mieux vaut une adresse qu'un vide.
 */
export function werName(text) {
  const t = String(text == null ? "" : text).trim();
  if (!istNurMail(t)) return t;
  const stamm = t.slice(0, t.indexOf("@")).split(/[._+-]+/).filter(Boolean);
  const name = stamm
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ")
    .trim();
  return name || t;
}

/**
 * L'ADRESSE À METTRE DESSOUS, EN PETIT — et seulement quand la ligne ne
 * portait QU'ELLE. Une entrée qui nomme déjà son auteur n'a pas d'adresse
 * à montrer : le journal n'en sait rien, et l'inventer serait mentir.
 */
export function werMail(text) {
  const t = String(text == null ? "" : text).trim();
  return istNurMail(t) ? t : "";
}

// A6 (23.12.2026) : le serveur écrit « administrator », l'app dit « Administrator ». La table des rôles, avec aussi
// les noms du serveur : le même mot à l'écran et dans le CSV.
import { DROLE_LABEL } from "../../lib/roles.js"; import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
export const ROLLEN_WORT = Object.freeze({ system: "System",
  ...Object.fromEntries(Object.entries(ROLLE_ZU_DROLE).map(([rolle, drole]) => [rolle, DROLE_LABEL[drole] || (drole === "mitarbeiter" ? "Mitarbeiter" : drole)])),
  ...DROLE_LABEL,
});
/** Le profil d'une entrée, en mot d'écran (S2) : la même table. */
export const rolleWort = (r) => ROLLEN_WORT[r] || r;
