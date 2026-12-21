// ============================================================
//  03.11.2026 · DIE BEREICHE EINES MODULS — die Regel, rein, für alle Module.
//  Ein Bereich bündelt Reiter (`segs`) ; jeder Reiter gehört GENAU einem
//  Bereich, keiner fällt weg. Das LN-Modul hat seine eigene Tabelle
//  (ln/lnBereiche.js) ; Material und Material-QR lesen diese Regel.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";   // P100 G4 : l'interrupteur ui:bereich_pastille_ziel

/** Der Bereich eines Reiters ; unbekannt → `standard`. */
export function bereichVonSeg(bereiche, seg, standard = "") {
  const b = (bereiche || []).find((x) => x.segs.includes(seg));
  return b ? b.id : standard || ((bereiche && bereiche[0] && bereiche[0].id) || "");
}

/** Der erste verfügbare Reiter eines Bereichs (`da(seg)` : zeigt er sich ?). */
export function ersterReiterIn(bereiche, id, da = () => true) {
  const b = (bereiche || []).find((x) => x.id === id);
  if (!b) return "";
  return b.segs.find((s) => da(s)) || b.segs[0];
}

/** Prüft eine Tabelle : jeder Reiter in genau einem Bereich. Rendert die fehlenden/doppelten. */
export function bereicheLuecken(bereiche, segs) {
  const alle = (bereiche || []).flatMap((b) => b.segs);
  return {
    fehlen: segs.filter((s) => !alle.includes(s)),
    doppelt: alle.filter((s, i) => alle.indexOf(s) !== i),
    fremd: alle.filter((s) => !segs.includes(s)),
  };
}

// ============================================================
//  P3 P100 · part G4, 14.11.2026 — LA PASTILLE D'UN BEREICH OUVRE L'ONGLET
//  QUI PORTE LE COMPTE. Décisions : le PLAN prime (M4, 12:05Z) ; la ligne
//  « pas de correctif » venait d'un audit, pas du propriétaire. Puis la
//  FORME (M4, 13:54Z, DECISIONS-PROPRIETAIRE) : c'est (b).
//      zahlReiter = { [bereichId]: [ { seg, n }, … ] }   ← une liste ORDONNÉE
//      · la pastille montre la SOMME des n ;
//      · le clic ouvre le PREMIER seg de la liste qui a n > 0 ;
//      · exemple Material : planung = [ {seg:"woche", n:knapp}, {seg:"ar", n:pruef} ].
//
//  POURQUOI UNE LISTE, ET PAS UN OBJET. L'ORDRE est une information que seul
//  l'appelant possède : il sait lequel de ses onglets presse d'abord. Un objet
//  { seg: n } ne l'aurait pas portée, et la règle aurait dû retomber sur
//  l'ordre de `segs` — qui est l'ordre de la maquette, pas celui de l'urgence.
//
//  LE DÉFAUT. Le clic ouvrait `ersterReiterIn` — le PREMIER onglet du Bereich
//  — alors que la pastille peut montrer un compte venu d'un AUTRE onglet du
//  même Bereich. Material-QR (MaterialVerfolgung.jsx:830) en donne l'exemple :
//  `zahlen={{ pruefen: offenePruefungen.length + vorschlaege.length }}` pour un
//  Bereich à deux onglets (« pruefung », « vorschlaege »). Zéro Rückgabe et
//  trois Vorschläge : la pastille dit « 3 » et le clic ouvrait « Prüfung »,
//  vide. Le compte était vrai, l'onglet était faux.
//
//  CE QUE CES DEUX PORTES FONT. `bereichZahl` rend TOUJOURS le chiffre à
//  afficher : la somme de la liste quand elle est donnée, sinon le nombre par
//  Bereich de la forme d'aujourd'hui. `bereichZiel` rend l'onglet à ouvrir :
//  sous EIN, le premier seg de la LISTE qui porte un compte ; sinon, et sous
//  AUS, `ersterReiterIn` exactement comme avant.
//
//  TROIS GARDE-FOUS, et le banc les tient un par un :
//   · un seg ÉTRANGER au Bereich n'est ni compté ni ouvert — une liste mal
//     remplie ne fait pas sortir le clic de son Bereich ;
//   · un onglet CACHÉ (`da`) n'est jamais ouvert : on prend le porteur
//     suivant, et à défaut `ersterReiterIn`. La SOMME non plus ne le compte
//     pas (M4, 14:20Z) : un chiffre qu'on ne peut pas atteindre est un
//     chiffre qui MENT. Mon premier jet laissait la somme entière ; la
//     décision est l'inverse, et elle est plus juste. Du coup la pastille et
//     le clic ne se contredisent jamais — zéro si et seulement si aucun
//     porteur n'est visible (clause ③b du banc). Un compte donné par Bereich
//     ne nomme aucun onglet : là, `da` n'a pas de prise, et rien ne change ;
//   · `n` n'est un compte que s'il est un VRAI nombre > 0 ("3", NaN, −4 : non).
//
//  SANS DANGER AVANT LES APPELANTS. Sans `zahlReiter`, aucun onglet n'est
//  nommé : sous EIN la règle retombe sur le premier onglet et RIEN ne change
//  (clause ④ du banc). Allumer la clé d'avance est inoffensif, jamais
//  trompeur. Les appelants (Material, Fahrgemeinschaft) sont à M5, sous la
//  MÊME clé.
//  Banc : src/__tests__/rappels-1114/p100-g4-pastille-ouvre-l-onglet.test.js.
//  Fiche : docs/schalter/ui-bereich-pastille-ziel.md.
// ============================================================
export const BEREICH_ZIEL_SCHALTER = "ui:bereich_pastille_ziel";
function bereichZielAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(BEREICH_ZIEL_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** La liste ordonnée d'un Bereich, ou `null` si l'appelant n'en a pas donné. */
const reiterListe = (zahlReiter, id) => {
  const v = zahlReiter && zahlReiter[id];
  return Array.isArray(v) ? v : null;
};
/** Un compte n'est un compte que s'il est un vrai nombre > 0. */
const zahlVon = (n) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);

/** Le nombre que la pastille montre : la somme de la liste — SANS les onglets
 *  cachés (`da`) —, sinon le compte par Bereich. */
export function bereichZahl(bereiche, id, zahlen = {}, zahlReiter = null, da = () => true) {
  const l = reiterListe(zahlReiter, id);
  if (l) {
    const b = (bereiche || []).find((x) => x.id === id);
    if (!b) return 0;
    return l.reduce((s, e) => s + (e && b.segs.includes(e.seg) && da(e.seg) ? zahlVon(e.n) : 0), 0);
  }
  const v = zahlen && zahlen[id];
  return typeof v === "number" ? v || 0 : 0;   // un compte par Bereich ne nomme aucun onglet : `da` n'a pas de prise
}

/** L'onglet qu'ouvre la pastille : le premier de la LISTE qui porte un compte, sinon le premier disponible. */
export function bereichZiel(bereiche, id, da = () => true, zahlReiter = null, opts) {
  const erster = ersterReiterIn(bereiche, id, da);
  if (!bereichZielAn(opts)) return erster;
  const b = (bereiche || []).find((x) => x.id === id);
  if (!b) return erster;
  const l = reiterListe(zahlReiter, id);
  if (!l) return erster;
  const t = l.find((e) => e && b.segs.includes(e.seg) && da(e.seg) && zahlVon(e.n) > 0);
  return t ? t.seg : erster;
}
