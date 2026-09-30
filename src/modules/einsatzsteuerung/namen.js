// ============================================================
//  W3 · LA LISTE DES NOMS, CÔTÉ STAMMDATEN (clause 241 ③)
//
//  Ce fichier fait UNE chose : brancher le noyau pur (`namenKern.js`) sur la
//  liste que la maison rend déjà — `namensListe(sd)` (logic.js l.148), dont
//  le discriminant d'homonyme est garanti UNIQUE depuis la revue E0.
//
//  POURQUOI DEUX FICHIERS. `logic.js` tire tout le 360° derrière lui
//  (verwaltung, unterkunft, notation, lohn, geo, woche, planungsAssistent) :
//  un composant d'écran qui l'importerait paierait cet arbre à chaque
//  montage, et chaque banc de rendu le paierait dans son délai (« le
//  chargement se paie avant la montre »). Le composant `NamensWahl` ne
//  connaît donc que `namenKern.js`, qui n'importe que `clean`. Ici, et ici
//  seulement, les deux se rejoignent.
//
//  AUCUNE RÈGLE NEUVE N'ENTRE ICI. Le discriminant, l'identifiant à écrire,
//  l'unicité : tout vient de `namensListe`. Ce fichier ne fait qu'ajouter à
//  chaque entrée le `zusatz` que l'œil doit lire et que le clavier doit
//  pouvoir atteindre — il est DÉDUIT de `wert` et `name`, jamais recomposé.
//
//  Garde : src/modules/einsatzsteuerung/__tests__/w3-namen-stammdaten.test.js
// ============================================================
import { namensListe, TRENNER } from "./logic.js";
import { aufloesenAus, vorschlaegeAus, zusatzVon } from "./namenKern.js";

/** Les entrées de choix pour les Stammdaten : celles de `namensListe`, plus
 *  le discriminant séparé, pour que l'écran puisse le montrer en gris à
 *  côté du nom au lieu d'une chaîne « Nom · Ville » que l'œil doit découper. */
export function namenEintraege(sd) {
  return namensListe(sd).map((e) => ({ ...e, zusatz: zusatzVon(e, TRENNER) }));
}

/** Ce que ce texte propose, classé. `max` par défaut : celui du noyau. */
export function namenVorschlaege(sd, text, opts = {}) {
  return vorschlaegeAus(namenEintraege(sd), text, opts);
}

/** Ce que ce texte DÉSIGNE :
 *    { eindeutig: {wert, name, maId} } — une personne, et une seule ;
 *    { mehrdeutig: [ … ] }             — plusieurs, la question reste posée ;
 *    { niemand: true, text }           — personne ne répond ;
 *    { leer: true }                    — rien n'est écrit (vider la cellule). */
export function namenAufloesen(sd, text) {
  return aufloesenAus(namenEintraege(sd), text);
}

// ------------------------------------------------------------
//  LE MÊME CHAMP POUR KUNDE ET MATERIAL.
//
//  `kundenStamm` (App.jsx l.4565) et `matCatalog` (l.4574) sont des listes
//  de CHAÎNES, servies aujourd'hui par deux datalists natives (`k2-kunden`
//  l.8279, `k2-matnames` l.8278) qui souffrent exactement des trois maux
//  mesurés sur `k2-manames`. Les mêmes entrées, au même format, et le même
//  champ les sert — sans identifiant, parce qu'un client et un article n'en
//  portent pas dans ces deux listes.
// ------------------------------------------------------------
export function texteEintraege(liste) {
  const gesehen = new Set();
  const raus = [];
  for (const x of Array.isArray(liste) ? liste : []) {
    const n = String(x == null ? "" : x).replace(/\s+/g, " ").trim();
    if (!n || gesehen.has(n.toLowerCase())) continue;
    gesehen.add(n.toLowerCase());
    raus.push({ wert: n, name: n, maId: "", mehrfach: false, zusatz: "" });
  }
  return raus;
}
