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
//  QUI PORTE LE COMPTE. Décision : le PLAN prime (M4, 12:05Z) ; la ligne
//  « pas de correctif » venait d'un audit, pas du propriétaire.
//
//  LE DÉFAUT. Le clic ouvrait `ersterReiterIn` — le PREMIER onglet du Bereich
//  — alors que la pastille peut montrer un compte venu d'un AUTRE onglet du
//  même Bereich. Material-QR (MaterialVerfolgung.jsx:830) en donne l'exemple :
//  `zahlen={{ pruefen: offenePruefungen.length + vorschlaege.length }}` pour un
//  Bereich à deux onglets (« pruefung », « vorschlaege »). Zéro Rückgabe et
//  trois Vorschläge : la pastille dit « 3 » et le clic ouvrait « Prüfung »,
//  vide. Le compte était vrai, l'onglet était faux.
//
//  CE QUE CES DEUX PORTES FONT. `bereichZahl` lit un compte donné PAR BEREICH
//  (un nombre, la forme d'aujourd'hui) OU par onglet (un objet, ou à plat) et
//  rend TOUJOURS le même chiffre à afficher. `bereichZiel` rend l'onglet à
//  ouvrir : sous EIN, le premier onglet DISPONIBLE qui porte un compte ;
//  sinon, et sous AUS, `ersterReiterIn` exactement comme aujourd'hui.
//
//  SANS DANGER AVANT LES APPELANTS. Un compte donné par Bereich ne nomme aucun
//  onglet : l'information n'existe pas. Sous EIN, la règle retombe donc sur le
//  premier onglet et RIEN ne change tant qu'un appelant n'a pas donné ses
//  comptes par onglet (clause ④ du banc). Allumer la clé d'avance est
//  inoffensif, jamais trompeur.
//  Banc : src/__tests__/rappels-1114/p100-g4-pastille-ouvre-l-onglet.test.js.
//  Fiche : docs/schalter/ui-bereich-pastille-ziel.md.
// ============================================================
export const BEREICH_ZIEL_SCHALTER = "ui:bereich_pastille_ziel";
function bereichZielAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(BEREICH_ZIEL_SCHALTER) === true; } catch { return false; }   // interrupteur illisible : AUS
}
/** Les comptes par onglet d'un Bereich : `zahlen[id]` s'il est un objet, sinon `zahlen` à plat. */
const jeReiter = (zahlen, id) => {
  const v = zahlen && zahlen[id];
  return v && typeof v === "object" ? v : zahlen || {};
};
/** Le nombre que la pastille montre : un compte par Bereich, ou la somme des comptes par onglet. */
export function bereichZahl(bereiche, id, zahlen = {}, _da = () => true) {
  const v = zahlen && zahlen[id];
  if (typeof v === "number") return v || 0;
  const b = (bereiche || []).find((x) => x.id === id);
  if (!b) return 0;
  const je = jeReiter(zahlen, id);
  return b.segs.reduce((s, seg) => s + (Number(je[seg]) || 0), 0);
}
/** L'onglet qu'ouvre la pastille : celui qui PORTE le compte, sinon le premier disponible. */
export function bereichZiel(bereiche, id, da = () => true, zahlen = {}, opts) {
  const erster = ersterReiterIn(bereiche, id, da);
  if (!bereichZielAn(opts)) return erster;
  const b = (bereiche || []).find((x) => x.id === id);
  if (!b) return erster;
  const je = jeReiter(zahlen, id);
  return b.segs.find((s) => da(s) && (Number(je[s]) || 0) > 0) || erster;
}
