// ============================================================
//  G4 · LA CONSERVATION DES PIÈCES (01.10.2026).
//  (Réforme R10 du concept DB, part de la phase G ; point M3 de la
//   déclaration du 13.10, le seul que la déclaration qualifie de non atteint.)
//
//  CE FICHIER NE SUPPRIME RIEN, ET C'EST SA PREMIÈRE PROPRIÉTÉ. Il calcule
//  jusqu'à quand une pièce est conservée, et il s'arrête là. Aucune fonction
//  n'efface, n'archive ni ne masque, et un banc le vérifie en lisant les
//  exports de ce module. La raison est la porte de retour : ce qu'une
//  suppression emporte ne revient pas, et un auditeur à qui l'on répondrait
//  « nous l'avons supprimée automatiquement » entendrait l'aveu que personne
//  n'a choisi la règle qui l'a supprimée.
//
//  AUCUNE DURÉE N'A DE DÉFAUT. Les durées de conservation sont une décision
//  de le propriétaire (elle est dans sa liste depuis le 30.09), et leur défaut est
//  « non fixée », pas dix ans. Tant qu'une catégorie n'a pas sa durée, l'état
//  d'une pièce de cette catégorie est `nicht_festgelegt`, qui n'est ni
//  « à conserver » ni « conservable plus longtemps » : c'est l'absence de
//  règle, et l'écran la nomme. Une politique de conservation qui effacerait
//  par défaut serait la pire des portes sans retour.
//
//  ET LE POINT DE DÉPART PENCHE DU CÔTÉ QUI CONSERVE. Une durée se compte à
//  partir de la fin de l'année civile de la pièce, et non de sa date : les
//  deux se défendent, elles diffèrent d'un an au plus, et celle qui se compte
//  à la date déclarerait une pièce échue jusqu'à un an trop tôt. Devant un
//  auditeur, garder trop longtemps est une maladresse ; avoir jeté trop tôt
//  est un manquement. Le choix reste celui de le propriétaire et il est réglable ;
//  c'est le DÉFAUT qui est choisi ici, et il est choisi dans ce sens-là.
//
//  AUCUN LIBELLÉ NE CITE UN PARAGRAPHE, même quand la durée vient d'une loi :
//  même décision que pour le temps de travail, et pour la même raison, un
//  texte juridique non relu par le conseil sera recopié ailleurs.
// ============================================================
import { KATEGORIEN } from "../modules/datencenter/logic.js";
import { isoDay } from "./dates.js";

/** Les catégories de pièces du Datencenter, qui est la source unique des
 *  documents. La liste n'est PAS recopiée : elle se lit là où elle vit, pour
 *  qu'une catégorie neuve ne naisse jamais sans politique de conservation. */
export const AUFBEWAHRUNG_KATEGORIEN = Object.freeze(KATEGORIEN.map((k) => k.id));

const KATEGORIE_NAMEN = new Set(AUFBEWAHRUNG_KATEGORIEN);
/** `kategorie` est-elle une catégorie connue du Datencenter ? */
export const istKategorie = (k) => KATEGORIE_NAMEN.has(String(k || ""));

/** Les deux points de départ possibles d'une durée. Le défaut est le second,
 *  et le commentaire d'en-tête dit pourquoi. */
export const AUFBEWAHRUNG_BEGINN = Object.freeze(["dokumentdatum", "jahresende"]);
export const AUFBEWAHRUNG_BEGINN_STANDARD = "jahresende";

/** Les états d'une pièce au regard de la conservation. Quatre, et chacun est
 *  un fait distinct. `abgelaufen` ne veut PAS dire « à supprimer » : il veut
 *  dire que la durée fixée est écoulée, et ce qu'on en fait est une décision
 *  humaine qui n'est pas dans ce fichier. */
export const AUFBEWAHRUNG_STAND = Object.freeze({
  nicht_festgelegt: "nicht_festgelegt",
  nicht_bewertet: "nicht_bewertet",
  laufend: "laufend",
  abgelaufen: "abgelaufen",
});

/** Les textes d'écran, en allemand, traduits à la lecture. Aucun ne porte de
 *  chiffre et aucun ne cite un paragraphe. */
export const AUFBEWAHRUNG_TEXT = Object.freeze({
  nicht_festgelegt: "Aufbewahrungsfrist nicht festgelegt: diese Unterlage wird unverändert aufbewahrt.",
  unbekannte_kategorie: "Unbekannte Kategorie: ohne Kategorie gibt es keine Frist, und es wird nichts entfernt.",
  ohne_datum: "Nicht bewertet: diese Unterlage trägt kein Datum, von dem eine Frist liefe.",
  laufend: "Innerhalb der Aufbewahrungsfrist.",
  abgelaufen: "Aufbewahrungsfrist abgelaufen: über das Weitere entscheidet ein Mensch, nichts wird von selbst entfernt.",
  nichts_wird_entfernt: "Dieses Haus entfernt keine Unterlage aufgrund einer Frist von selbst.",
  sicherung_unbekannt: "Nicht gemessen: es ist nicht bekannt, wann zuletzt gesichert wurde.",
  sicherung_ohne_grenze: "Kein höchstes Alter festgelegt: das Alter der Sicherung wird gezeigt und nicht bewertet.",
  sicherung_frisch: "Die letzte Sicherung liegt innerhalb des festgelegten Alters.",
  sicherung_alt: "Die letzte Sicherung ist älter als festgelegt.",
});

const txt = (v) => String(v == null ? "" : v).trim();
const hat = (o, k) => !!o && Object.prototype.hasOwnProperty.call(o, k);
// UN BOOLÉEN N'EST PAS UNE DURÉE, et mon propre banc l'a trouvé : `+true`
// vaut 1, donc un réglage mal écrit devenait « un an » et déclarait échues
// des pièces de dix ans. Seuls un nombre et une chaîne de chiffres comptent.
const ganz = (v) => {
  if (typeof v !== "number" && typeof v !== "string") return null;
  if (typeof v === "string" && !v.trim()) return null;
  return Number.isInteger(+v) && +v > 0 ? +v : null;
};

/**
 *  LES RÉGLAGES, AVEC LEURS DÉFAUTS HONNÊTES.
 *
 *  `jahre` par catégorie : `null` tant que personne n'a fixé la durée. Une
 *  valeur qui n'est pas un entier positif vaut `null` et non zéro : zéro
 *  année voudrait dire « échue le jour même », ce qui est exactement
 *  l'inverse de ce qu'une absence de règle doit produire.
 */
export function aufbewahrungEinstellungen(einstellungen) {
  const e = einstellungen && typeof einstellungen === "object" ? einstellungen : {};
  const a = e.aufbewahrung && typeof e.aufbewahrung === "object" ? e.aufbewahrung : {};
  const roh = a.jahre && typeof a.jahre === "object" ? a.jahre : {};
  const jahre = {};
  for (const k of AUFBEWAHRUNG_KATEGORIEN) jahre[k] = hat(roh, k) ? ganz(roh[k]) : null;
  const beginn = txt(a.beginn);
  return Object.freeze({
    jahre: Object.freeze(jahre),
    beginn: AUFBEWAHRUNG_BEGINN.includes(beginn) ? beginn : AUFBEWAHRUNG_BEGINN_STANDARD,
  });
}

/** La durée fixée pour une catégorie, ou `null`. Une catégorie inconnue ne
 *  reçoit JAMAIS une durée par défaut : c'est la leçon de la fiche condamnée
 *  par une catégorie inconnue (« aufenthalt »), et ici elle coûterait une
 *  pièce. */
export function aufbewahrungFrist(kategorie, einstellungen) {
  const k = txt(kategorie);
  const r = aufbewahrungEinstellungen(einstellungen);
  if (!istKategorie(k)) {
    return Object.freeze({ kategorie: k, jahre: null, bekannt: false,
      grund: AUFBEWAHRUNG_TEXT.unbekannte_kategorie });
  }
  const jahre = r.jahre[k];
  return Object.freeze({ kategorie: k, jahre, bekannt: true,
    grund: jahre == null ? AUFBEWAHRUNG_TEXT.nicht_festgelegt : null });
}

/**
 *  JUSQU'À QUAND CETTE PIÈCE EST CONSERVÉE.
 *
 *  `dokument` : `{ kategorie, datum }`, où `datum` est la date de la pièce en
 *  ISO. Rend `{ stand, bis, jahre, text }`. `bis` est `null` partout où la
 *  question n'a pas de réponse, et `stand` dit laquelle des trois absences
 *  c'est : pas de catégorie, pas de durée fixée, pas de date.
 *
 *  Cette fonction ne touche à rien. Elle répond à une question.
 */
export function aufbewahrungStand(dokument, einstellungen, jetzt = new Date()) {
  const d = dokument && typeof dokument === "object" ? dokument : {};
  const frist = aufbewahrungFrist(d.kategorie, einstellungen);
  if (!frist.bekannt) {
    return Object.freeze({ stand: AUFBEWAHRUNG_STAND.nicht_festgelegt, bis: null, jahre: null,
      text: AUFBEWAHRUNG_TEXT.unbekannte_kategorie });
  }
  if (frist.jahre == null) {
    return Object.freeze({ stand: AUFBEWAHRUNG_STAND.nicht_festgelegt, bis: null, jahre: null,
      text: AUFBEWAHRUNG_TEXT.nicht_festgelegt });
  }
  const datum = txt(d.datum);
  const start = datum ? new Date(datum) : null;
  if (!start || Number.isNaN(start.getTime())) {
    return Object.freeze({ stand: AUFBEWAHRUNG_STAND.nicht_bewertet, bis: null, jahre: frist.jahre,
      text: AUFBEWAHRUNG_TEXT.ohne_datum });
  }
  const r = aufbewahrungEinstellungen(einstellungen);
  const bis = new Date(start);
  if (r.beginn === "jahresende") { bis.setMonth(11, 31); }
  bis.setFullYear(bis.getFullYear() + frist.jahre);
  const heute = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const abgelaufen = isoDay(bis) < isoDay(heute);
  return Object.freeze({
    stand: abgelaufen ? AUFBEWAHRUNG_STAND.abgelaufen : AUFBEWAHRUNG_STAND.laufend,
    bis: isoDay(bis), jahre: frist.jahre,
    text: abgelaufen ? AUFBEWAHRUNG_TEXT.abgelaufen : AUFBEWAHRUNG_TEXT.laufend,
  });
}

/**
 *  CE QUI RESTE À FIXER, pour que l'écran le montre et que la déclaration
 *  puisse dire où l'on en est. Rend les catégories sans durée, dans l'ordre
 *  du Datencenter. Vide est une bonne nouvelle.
 */
export function aufbewahrungOffen(einstellungen) {
  const r = aufbewahrungEinstellungen(einstellungen);
  return Object.freeze(AUFBEWAHRUNG_KATEGORIEN.filter((k) => r.jahre[k] == null));
}

/**
 *  L'ÉTAT DE LA SAUVEGARDE, lisible, sans rien promettre.
 *
 *  La reprise d'une sauvegarde quotidienne externe ne dépend pas de l'app :
 *  elle dépend d'un service dont l'abonnement a été résilié le 01.10.2026, et
 *  la décision de le reprendre appartient à le propriétaire. Ce que l'app peut faire
 *  est de DIRE l'âge de la dernière sauvegarde réussie, et de se taire quand
 *  elle ne le sait pas.
 *
 *  Un âge inconnu rend `gemessen: false` et jamais « à jour ». C'est le même
 *  piège que partout ailleurs aujourd'hui : l'absence d'une mesure se lit
 *  comme une bonne nouvelle si personne ne l'en empêche.
 */
export function sicherungStand({ letzteSicherung = null, hoechstalterTage = null,
  jetzt = new Date() } = {}) {
  const roh = txt(letzteSicherung);
  const d = roh ? new Date(roh) : null;
  if (!d || Number.isNaN(d.getTime())) {
    return Object.freeze({ gemessen: false, alterTage: null, grenze: ganz(hoechstalterTage),
      stand: AUFBEWAHRUNG_STAND.nicht_bewertet, text: AUFBEWAHRUNG_TEXT.sicherung_unbekannt });
  }
  const heute = jetzt instanceof Date ? jetzt : new Date(jetzt);
  const alterTage = Math.floor((heute - d) / 86400000);
  const grenze = ganz(hoechstalterTage);
  if (grenze == null) {
    return Object.freeze({ gemessen: true, alterTage, grenze: null,
      stand: AUFBEWAHRUNG_STAND.nicht_festgelegt,
      text: AUFBEWAHRUNG_TEXT.sicherung_ohne_grenze });
  }
  const alt = alterTage > grenze;
  return Object.freeze({ gemessen: true, alterTage, grenze,
    stand: alt ? AUFBEWAHRUNG_STAND.abgelaufen : AUFBEWAHRUNG_STAND.laufend,
    text: alt ? AUFBEWAHRUNG_TEXT.sicherung_alt : AUFBEWAHRUNG_TEXT.sicherung_frisch });
}

/** Ce que cette politique démontre, et ce qu'elle ne permet pas de conclure. */
export const AUFBEWAHRUNG_AUSSAGE = Object.freeze({
  belegt: Object.freeze([
    "Bis wann eine Unterlage aufbewahrt wird, sobald für ihre Kategorie eine Frist festgelegt ist.",
    "Für welche Kategorien noch keine Frist festgelegt ist.",
    "Wie alt die letzte erfolgreiche Sicherung ist, soweit dieses Datum bekannt ist.",
  ]),
  nichtBelegt: Object.freeze([
    "Dass eine Unterlage entfernt werden darf oder soll: darüber entscheidet ein Mensch.",
    "Dass ohne festgelegte Frist nichts aufzubewahren wäre: ohne Frist wird unverändert aufbewahrt.",
    "Dass eine Sicherung aktuell ist, solange ihr Alter nicht gemessen wurde.",
  ]),
});
