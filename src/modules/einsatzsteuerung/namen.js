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
import { normFunktion, funktionenTeilen, funktionsCode, STANDARD_FUNKTION_CODE } from "../../lib/funktionen.js";
// La priorité des deux magasins (Zuordnung de la Verwaltung, puis fiche)
// n'est écrite qu'à UN endroit dans la maison, et c'est celui-là.
import { funktionenWirksam as funktionenVon } from "../verwaltung/logic.js";   /* Sipo⇒425 (12.11) : la liste AFFICHÉE (425 dérivé de Sipo, interrupteur funktion.sipo_425) */ import { istBuero } from "../../lib/einsatzbereich.js";   // EXT-15

// ============================================================
//  W7 · LA CELLULE PROPOSE D'ABORD CEUX QUI TIENNENT LA FONCTION
//  (Wortlaut 372, et la réponse de le propriétaire du 30.09 — Wortlaut 259)
//
//  Wortlaut 372 : « les nom des mitarbeiter qui sont proposer doivent etre
//  ceux qui match avec la fonction voulu..par exemple dans la planification ».
//  Wortlaut 259 : « oui mais les noms ne sont pas encore classé..il va
//  falloir une liste de tout les mitarbeiter classée avec leur fonction..c
//  est pas encore le cas ».
//
//  CE QUE CES DEUX PHRASES IMPOSENT ENSEMBLE. Les qualifiés d'abord —
//  mais RIEN n'est retiré, et c'est la seconde phrase qui l'exige : tant
//  que la classification n'est pas faite, un filtre qui retire viderait la
//  cellule de tous ceux dont la maison ne sait encore rien. L'écran voit
//  donc les qualifiés en tête, puis les autres, marqués et atteignables.
//
//  LA FONCTION COMBINÉE COMPTE. La maison écrit parfois une paire dans une
//  seule case (« 150 SA / 100 SI ») : `funktionenTeilen` la sépare, et les
//  DEUX moitiés valent. Sans cela, un homme enregistré par sa paire
//  passerait pour non qualifié dans chacune de ses deux fonctions.
//
//  ET CE FICHIER NE JUGE TOUJOURS AUCUN DROIT. Marquer n'est pas refuser :
//  la porte `darfEingeplantWerden` et le verrou du mois restent où ils
//  sont, appelés par `wahlSchritt` au moment de la POSE.
// ============================================================

/** Les codes que porte vraiment cette entrée, une paire dépliée. */
function codesVon(ma, maFunktionen) {
  const raus = new Set();
  for (const roh of funktionenVon(ma, maFunktionen) || []) {
    const t = funktionenTeilen(roh);
    for (const teil of [t.funktion, t.zweitfunktion, roh]) {
      const n = normFunktion(teil);
      if (n) raus.add(n);
    }
  }
  return raus;
}

/** LA MARQUE, ET SES DEUX RAISONS. `passt: undefined` quand personne n'a
 *  posé la question — un appelant sans fonction demandée laisse la liste
 *  exactement comme elle était. */
export function fuerFunktionMarkieren(eintraege, sd, funktion, maFunktionen = null) {
  const soll = normFunktion(funktion);
  if (!soll) return eintraege;
  // QCM B8 (Inhaber 30.10.2026) : « quand on planifie quelqu'un comme Helfer … aucun nom ne doit sortir
  // violet ». Wer als Helfer eingeplant wird, HAT die Funktion Helfer (die Schicht gibt sie ihm) : in einer
  // Helfer-Zeile passt jeder, niemand wird markiert. Nur gelesen — keine Fiche wird beschrieben.
  // Die anderen Funktionen markieren weiter (Wortlaut 552).
  if (funktionsCode(soll) === STANDARD_FUNKTION_CODE) return eintraege.map((e) => ({ ...e, passt: true, hinweis: "", hinweisGrund: "" }));
  const proId = new Map();
  for (const m of (sd && sd.mitarbeiter) || []) if (m && m.id) proId.set(String(m.id), m);
  return eintraege.map((e) => {
    const ma = proId.get(String(e.maId)) || { id: e.maId, name: e.name };
    const codes = codesVon(ma, maFunktionen);
    if (codes.has(soll)) return { ...e, passt: true, hinweis: "", hinweisGrund: "" };
    // DEUX SILENCES DIFFÉRENTS, DEUX PHRASES DIFFÉRENTES. « il tient
    // d'autres fonctions, pas celle-là » et « personne ne l'a encore
    // classé » n'appellent pas le même geste : le premier va à la
    // planification, le second à la FunktionsListe.
    const eingeordnet = codes.size > 0;
    return { ...e, passt: false,
      hinweisGrund: eingeordnet ? "andere_funktion" : "nicht_eingeordnet",
      hinweis: eingeordnet ? "nicht für diese Funktion eingetragen" : "noch nicht eingeordnet",
      // La fonction demandée voyage avec la marque : l'écran la montre à
      // côté de la phrase au lieu de la coller dedans (une phrase qui
      // porte un code ne peut pas être une clé de traduction).
      hinweisFunktion: soll };
  });
}

/** Les entrées de choix pour les Stammdaten : celles de `namensListe`, plus
 *  le discriminant séparé, pour que l'écran puisse le montrer en gris à
 *  côté du nom au lieu d'une chaîne « Nom · Ville » que l'œil doit découper.
 *
 *  `funktion` (facultative) marque les entrées sans en retirer aucune.
 *  `maFunktionen` : la Zuordnung de la Verwaltung (`state:verwaltung`), que
 *  les Stammdaten ne portent PAS. Sans elle, seule la fiche parle — c'est
 *  moins, jamais faux, et le banc le mesure. */
export function namenEintraege(sd, { funktion = "", maFunktionen = null, mitBuero = false } = {}) {   // EXT-15 (Entscheid 3) : Büro-Personal nicht zur Auswahl ; `mitBuero` fürs AUFLÖSEN bestehender Zellen
  const buero = mitBuero ? null : new Set(((sd && sd.mitarbeiter) || []).filter(istBuero).map((m) => m.id)); const roh = namensListe(sd).filter((e) => !buero || !buero.has(e.maId)).map((e) => ({ ...e, zusatz: zusatzVon(e, TRENNER) }));
  return fuerFunktionMarkieren(roh, sd, funktion, maFunktionen);
}

/** Ce que ce texte propose, classé. `max` par défaut : celui du noyau.
 *  `funktion` : les noms qui la tiennent viennent d'abord, les autres
 *  restent visibles et MARQUÉS (Wortlaut 372 + 259). */
export function namenVorschlaege(sd, text, { funktion = "", maFunktionen = null, ...opts } = {}) {
  return vorschlaegeAus(namenEintraege(sd, { funktion, maFunktionen }), text, opts);
}

/** Ce que ce texte DÉSIGNE :
 *    { eindeutig: {wert, name, maId} } — une personne, et une seule ;
 *    { mehrdeutig: [ … ] }             — plusieurs, la question reste posée ;
 *    { niemand: true, text }           — personne ne répond ;
 *    { leer: true }                    — rien n'est écrit (vider la cellule). */
export function namenAufloesen(sd, text) {
  return aufloesenAus(namenEintraege(sd, { mitBuero: true }), text);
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
