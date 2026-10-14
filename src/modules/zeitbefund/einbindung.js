// ============================================================
//  L'EMBRANCHEMENT — CE QU'IL FAUT SAVOIR POUR QU'UNE VIEILLE PLUME
//  ÉCRIVE PAR LES COMMANDES DE Z1.
//  29.09.2026 · Z4 de la phase C bis, clause 226 : « les écritures passent
//  par les commandes du repository ».
//
//  LE PROBLÈME, ET IL EST ENTIER DANS UNE PHRASE. Les écrans d'hier tiennent
//  une case par UNE clé — `e.id`, c'est-à-dire `weekTag_bi_d_pi` — et rien
//  d'autre. Les sept commandes de Z1, elles, demandent une IDENTITÉ : le
//  `sid` de la Schicht, le jour ISO, la personne, et les quatre coordonnées.
//  Entre les deux il manque une traduction, et App.jsx n'est pas l'endroit où
//  l'écrire : une règle posée dans un fichier de seize mille lignes n'a pas de
//  banc, donc pas de preuve.
//
//  CE FICHIER EST PUR. Il ne lit aucun magasin, n'écrit nulle part, ne connaît
//  ni React ni le réseau. On lui donne les semaines chargées et une clé ; il
//  rend soit l'ORDRE à passer à une commande de Z1, soit le MOTIF NOMMÉ pour
//  lequel il ne peut pas — jamais `null` tout court, jamais un repli muet.
//  [[le-garde-fou-qui-cache-le-manque]] : une garde qui accepte au lieu de
//  refuser est pire que pas de garde du tout.
//
//  TROIS SILENCES QU'IL NE CONFOND PAS.
//   ① Aucune semaine chargée : personne n'a regardé (`OHNE_WOCHEN`).
//   ② Des semaines chargées, mais pas cette case : la clé ne désigne aucun
//      Einsatz de ce qui est chargé (`OHNE_EINSATZ`) — le cas d'une semaine
//      voisine non montée, qui se répare en chargeant, pas en devinant.
//   ③ Un statut que Z1 ne modélise pas (`unterwegs`, `vorort`, `feierabend` :
//      l'état de déplacement du téléphone, qui n'est ni une présence ni une
//      absence au sens de la clause 226) : `OHNE_ZEITBEFUND_STATUS`. Celui-là
//      reste sur l'ancienne plume, et le dire est la moitié du travail.
//
//  CE QU'IL NE FAIT PAS : décider. Les droits, le mois clos, la trace, la
//  cloche et le chemin de retour vivent dans les portes de Z1. Ce fichier
//  prépare l'argument, il ne le joue pas.
// ============================================================
import { clean } from "../../lib/format.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { eKey, tagVonEinsatz, sidVonZelle } from "./adapter.js";
import { PRAESENZ_STATUS, FAHRT_STATUS } from "./logic.js";

// ------------------------------------------------------------
//  LES MOTIFS, NOMMÉS. [[refus-motif-obligatoire]] : un refus qui ne dit pas
//  pourquoi n'est pas une règle, c'est un mur. Ces constantes sont exportées
//  pour que le banc les épingle par leur NOM et non par leur texte — une
//  phrase se reformule, une constante se renomme en cassant son appelant.
// ------------------------------------------------------------
export const OHNE_SCHLUESSEL = "Ohne Schlüssel gibt es keine Zelle";
export const OHNE_WOCHEN = "Ohne geladene Woche lässt sich diese Zelle nicht verorten";
export const OHNE_EINSATZ = "Zu diesem Schlüssel gibt es in den geladenen Wochen keinen Einsatz";
export const OHNE_ZEITBEFUND_STATUS =
  "Diesen Status kennt der Zeitbefund nicht — er bleibt beim alten Schreiber";
export const OHNE_WERT = "Ohne Wert gibt es nichts zu schreiben";

/** Les statuts de déplacement du téléphone. Ils vivent dans `state:anwesen`
 *  depuis bien avant l'update 17 et ne sont PAS des présences au sens de la
 *  clause 226 : « unterwegs » ne dit pas qu'un homme a travaillé, il dit qu'il
 *  roule. Z1 ne les modélise pas, et les y forcer inventerait un fait.
 *
 *  14.10.2026 · LAUF 4 · D1 — LA LISTE A DESCENDU DANS `logic.js`, à côté de
 *  celle des présences : deux LECTEURS s'en servent maintenant (la garde de
 *  l'adaptateur et le jeton de l'écran), et un lecteur ne peut pas importer
 *  cette porte d'ÉCRITURE sans boucler. Elle est RÉEXPORTÉE ici et pas
 *  recopiée (doctrine S-072), pour que les importateurs d'hier — et le banc
 *  de constat de M4 — continuent de la trouver à son nom. */
export { FAHRT_STATUS };

const liste = (wochen) => (Array.isArray(wochen)
  ? wochen.filter(Boolean)
  : (wochen ? [wochen] : []));

/** L'entrée de `state:anwesen` arrive en objet (depuis S05) ou en chaîne nue
 *  (entrées anciennes). Les deux passent ici. `null` reste `null` : un magasin
 *  muet ne se lit pas « anwesend ». */
export function anwesenWert(roh) {
  if (roh == null) return null;
  if (typeof roh === "object") {
    return { st: clean(roh.st), grund: clean(roh.grund), ts: clean(roh.ts),
      name: clean(roh.name), von: clean(roh.von) };
  }
  const s = clean(roh);
  return s ? { st: s, grund: "", ts: "", name: "", von: "" } : null;
}

// ------------------------------------------------------------
//  ① RETROUVER L'EINSATZ D'UNE CLÉ.
//
//  Par `weekEinsaetze`, et par elle seule : c'est la SEULE autorité qui sache
//  déplier une semaine compactée (doctrine S-072). Découper la chaîne
//  `weekTag_bi_d_pi` serait plus court et faux au premier `_` dans un tag.
// ------------------------------------------------------------
/** @returns {?{week:object,e:object}} la semaine et l'Einsatz, ou `null`. */
export function einsatzFinden(wochen, id) {
  const k = clean(id);
  if (!k) return null;
  for (const w of liste(wochen)) {
    for (const e of weekEinsaetze(w)) {
      if (!e) continue;
      const ek = clean(e.id) || eKey(w.tag, e.block, e.tag, e.pi);
      if (ek === k) return { week: w, e };
    }
  }
  return null;
}

/** Les coordonnées complètes d'une case — ce que les commandes de Z1
 *  demandent, et rien de plus. `null` quand la clé ne se retrouve pas. */
export function ortAus(wochen, id) {
  const treffer = einsatzFinden(wochen, id);
  if (!treffer) return null;
  const { week, e } = treffer;
  return {
    sid: sidVonZelle(week, e.block, e.tag) || "",
    tag: tagVonEinsatz(week, e) || "",
    person: { name: clean(e.name) || "", maId: null },
    ort: { weekTag: week.tag, bi: e.block, d: e.tag, pi: e.pi },
    planNetto: Number(e.net) || 0,
    baustelle: clean(e.baustelle) || "",
  };
}

/** Le motif du refus quand `ortAus` rend `null` — et il distingue les deux
 *  silences : rien de chargé, ou chargé sans cette case. */
const ortFehlt = (wochen, id) => (clean(id)
  ? (liste(wochen).length ? OHNE_EINSATZ : OHNE_WOCHEN)
  : OHNE_SCHLUESSEL);

// ------------------------------------------------------------
//  ② L'ORDRE DE PRÉSENCE.
//
//  DEUX PORTES, ET LE CHOIX N'EST PAS DE CONFORT. `melden` est celle du
//  Sakra : sa propre équipe, le jour même, SANS motif — et le motif déjà
//  consigné par l'Einsatzleitung survit à son pointage (S05, KONF2 ④).
//  `qualifizieren` est celle de l'Einsatzleitung : le motif y est Pflicht.
//  Router une Meldung du Sakra vers `qualifizieren` la ferait refuser pour un
//  motif qu'il n'a pas le droit d'écrire ; l'inverse effacerait la
//  qualification. C'est `wert.von === "sakra"` qui tranche, parce que c'est
//  ce que l'écran d'hier écrit déjà dans le magasin.
//
//  LE MOTIF N'EST JAMAIS RECOPIÉ VERS `melden`. L'appelant d'hier reconduisait
//  l'ancien motif à la main (App.jsx, Sakra-Mappe) ; `melden` le relit et le
//  reconduit lui-même. Le lui repasser le ferait REFUSER
//  (`SAKRA_QUALIFIZIERT_NICHT`) : deux plumes pour une règle, et la seconde
//  perd. On lui passe donc "" et on laisse la porte faire son travail.
// ------------------------------------------------------------
/**
 *  @returns {{befehl:string,args:object}|{fehlt:string}} l'ordre, ou le motif.
 */
export function anwesenAuftrag({ wochen = null, id = "", wert = null,
  akteur = "", rolle = "", heute = "", melderTeam = "", kanal = "einsatzleiter" } = {}) {
  const k = clean(id);
  if (!k) return { fehlt: OHNE_SCHLUESSEL };
  const w = anwesenWert(wert);
  // `null` est un effacement légitime : la case redevient `offen`.
  const status = w ? clean(w.st) : "offen";
  if (!PRAESENZ_STATUS.includes(status)) return { fehlt: OHNE_ZEITBEFUND_STATUS };
  const o = ortAus(wochen, k);
  if (!o) return { fehlt: ortFehlt(wochen, k) };

  if (w && clean(w.von) === "sakra") {
    return { befehl: "melden", args: {
      sid: o.sid, tag: o.tag, person: o.person, ort: o.ort,
      status, grund: "",
      melderTeam: clean(melderTeam) || null, schichtTeam: o.baustelle || null,
      heute: clean(heute) || "", melder: clean(akteur) || clean(w.name) || null,
      rolle: clean(rolle) || null,
    } };
  }
  return { befehl: "qualifizieren", args: {
    sid: o.sid, tag: o.tag, person: o.person, ort: o.ort,
    status, grund: (w && w.grund) || "",
    akteur: clean(akteur) || null, rolle: clean(rolle) || null, kanal,
  } };
}

// ------------------------------------------------------------
//  ③ L'ORDRE DES HEURES RÉELLES.
//
//  `istSetzen` porte la marque tranchée (`abgleich`, ex-`st`) et le net du
//  plan. Les deux viennent de la case elle-même : `plan` quand l'appelant l'a
//  écrit, sinon le `net` de l'Einsatz — jamais 0 par défaut, parce que 0 se
//  lit « aucune heure prévue » et commande la différence affichée à l'écran.
// ------------------------------------------------------------
export function istAuftrag({ wochen = null, id = "", wert = null,
  akteur = "", rolle = "", kanal = "einsatzleiter" } = {}) {
  const k = clean(id);
  if (!k) return { fehlt: OHNE_SCHLUESSEL };
  const o = ortAus(wochen, k);
  if (!o) return { fehlt: ortFehlt(wochen, k) };
  const r = (wert && typeof wert === "object") ? wert : null;
  const von = r ? clean(r.von) : "";
  const bis = r ? clean(r.bis) : "";
  return { befehl: "istSetzen", args: {
    sid: o.sid, tag: o.tag, person: o.person, ort: o.ort,
    von, bis,
    pause: (r && r.pause != null) ? r.pause : null,
    abgleich: (r && clean(r.st)) || null,
    planNetto: (r && r.plan != null) ? r.plan : (o.planNetto || null),
    akteur: clean(akteur) || null, rolle: clean(rolle) || null, kanal,
  } };
}

// ------------------------------------------------------------
//  ④ CE QUI A CHANGÉ ENTRE DEUX CARTES.
//
//  POURQUOI CETTE FONCTION EXISTE. Les setters d'hier (`setIst`,
//  `setAnwesen`) reçoivent l'objet ENTIER, une carte de plusieurs centaines de
//  cases, dont l'appelant n'a touché qu'une. Les commandes de Z1 écrivent UNE
//  case. Entre les deux, il faut savoir laquelle — et le savoir par
//  comparaison, jamais par confiance dans l'appelant.
//
//  ELLE NE REND PAS « rien » QUAND ELLE N'A PAS REGARDÉ : `vorher` absent rend
//  `null` (« pas comparable »), et `null` n'est pas `[]`. Un `[]` se lirait
//  « rien n'a changé » et ferait sauter l'écriture entière.
// ------------------------------------------------------------
/** @returns {?Array<{id:string,wert:*,vorher:*}>} les cases changées, ou `null`. */
export function karteUnterschied(vorher, nachher) {
  if (vorher == null || nachher == null) return null;
  if (typeof vorher !== "object" || typeof nachher !== "object") return null;
  const gleich = (a, b) => {
    if (a === b) return true;
    if (a == null || b == null) return false;
    try { return JSON.stringify(a) === JSON.stringify(b); } catch { return false; }
  };
  const out = [];
  const alle = new Set([...Object.keys(vorher), ...Object.keys(nachher)]);
  for (const k of alle) {
    if (gleich(vorher[k], nachher[k])) continue;
    out.push({ id: k, wert: Object.prototype.hasOwnProperty.call(nachher, k) ? nachher[k] : null,
      vorher: Object.prototype.hasOwnProperty.call(vorher, k) ? vorher[k] : null });
  }
  return out;
}

/** La case unique qu'un geste a touchée — ou `null` quand il y en a zéro,
 *  plusieurs, ou qu'on n'a pas pu comparer.
 *
 *  C'EST LE SEUL CAS QUI PASSE PAR Z1, ET LA BORNE EST VOLONTAIRE. Une carte
 *  qui change de vingt cases d'un coup n'est pas une saisie : c'est une
 *  restauration (`importSharePoint`) ou un semis (`SaatPanel`). Les faire
 *  passer par vingt commandes écrirait vingt lignes de Verlauf pour un geste
 *  qui n'en est pas un, et vingt fois la garde du mois clos sur des mois que
 *  personne n'a rouverts. Ces deux-là gardent leur plume, et le rapport le
 *  dit. */
export function einzelneAenderung(vorher, nachher) {
  const d = karteUnterschied(vorher, nachher);
  return (d && d.length === 1) ? d[0] : null;
}
