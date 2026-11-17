// ============================================================
//  T44 · P1 P54 (d2) · (c) — LES CASES « JOURS DE TRAVAIL », CÔTÉ RÈGLES.
//
//  M6 a tranché (rv0j) : les cases vont dans **Lohn › Büro-Personal**, à côté
//  de « Urlaub/J. ». Ni Stammdaten (bloqué par la preuve d'identité T36), ni
//  App.jsx.
//
//  Ce fichier ne contient que des fonctions PURES, pour deux raisons :
//   · `BueroPersonal.jsx` ne gagne qu'une poignée de lignes, et aucune logique ;
//   · chaque règle se mesure au banc sans monter un écran.
//
//  LA CLÉ COMMANDE AUSSI LE CHAMP. Sous AUS, `arbeitstage` n'entre même pas
//  dans la liste des champs de la fiche : les cases ne s'affichent pas, et
//  **rien ne peut être écrit par cet écran** — pas même par un formulaire
//  rempli avant l'extinction de la clé.
//
//  Fiche : docs/schalter/lohn-urlaub-regel-tage.md
// ============================================================
import { arbeitstageNormalisieren, urlaubRegelTageAn, ARBEITSTAGE_STANDARD } from "../../lib/arbeitstage.js";

export const ARBEITSTAGE_FELD = "arbeitstage";

/** Les jours offerts : lundi (1) à samedi (6). **Le dimanche n'est pas offert.** */
export const ARBEITSTAGE_WAHL = [1, 2, 3, 4, 5, 6];
export const ARBEITSTAGE_KURZ = { 1: "Mo", 2: "Di", 3: "Mi", 4: "Do", 5: "Fr", 6: "Sa" };
export const ARBEITSTAGE_LANG = { 1: "Montag", 2: "Dienstag", 3: "Mittwoch", 4: "Donnerstag", 5: "Freitag", 6: "Samstag" };

/** La liste des champs de la fiche, **plus** les jours — seulement sous la clé. */
export const ficheFelderMitTagen = (felder = []) =>
  (urlaubRegelTageAn() ? [...felder, ARBEITSTAGE_FELD] : [...felder]);

/** Une case cliquée. Rend la NOUVELLE liste, ou `null` quand elle retombe sur
 *  le standard — « absent = lun–ven » : on n'écrit pas une donnée pour dire
 *  l'état d'aujourd'hui, et décocher le dernier jour ne laisse pas une fiche
 *  sans aucun jour de travail. */
export function arbeitstageUmschalten(roh, tag) {
  const t = Number(tag);
  if (!ARBEITSTAGE_WAHL.includes(t)) return arbeitstageNormalisieren(roh);
  const jetzt = arbeitstageNormalisieren(roh) || ARBEITSTAGE_STANDARD;
  const neu = jetzt.includes(t) ? jetzt.filter((x) => x !== t) : [...jetzt, t];
  if (!neu.length) return null;   // plus un seul jour : on revient au standard
  const fertig = arbeitstageNormalisieren(neu);
  return fertig && fertig.join(",") === ARBEITSTAGE_STANDARD.join(",") ? null : fertig;
}

/** Ce que la colonne montre. `standard` dit que la fiche ne porte RIEN et que
 *  lun–ven s'applique : l'écran peut le griser au lieu de le crier. */
export function arbeitstageText(roh) {
  const tage = arbeitstageNormalisieren(roh);
  if (!tage) return { text: "Mo–Fr", standard: true, tage: ARBEITSTAGE_STANDARD };
  return { text: tage.map((t) => ARBEITSTAGE_KURZ[t]).join("·"), standard: false, tage };
}

/** Coché ? (sans fiche : lun–ven, comme partout ailleurs) */
export const arbeitstagAn = (roh, tag) => (arbeitstageNormalisieren(roh) || ARBEITSTAGE_STANDARD).includes(Number(tag));

/** Deux listes de jours disent-elles la MÊME chose ? (un tableau ne se compare
 *  pas par `===`, et c'est exactement le genre d'oubli qui écrit sans arrêt.) */
export function arbeitstageGleich(a, b) {
  const x = arbeitstageNormalisieren(a);
  const y = arbeitstageNormalisieren(b);
  if (x === null || y === null) return x === y;
  return x.join(",") === y.join(",");
}

/** LE JOUR OÙ LE CHANGEMENT PREND EFFET (M5, `jxcx`) : **le 1er du mois en
 *  cours**, comme le Land de T44. Jamais une date rétroactive : un mois passé,
 *  clos ou déjà parti en DATEV, ne change pas parce qu'on coche une case
 *  aujourd'hui. L'écran n'en propose pas d'autre. */
export function arbeitstageAb(heute = null) {
  //  LA DATE LOCALE, JAMAIS `toISOString` (M5, ioeq 5b — comme
  //  `bundeslandAbStandard` de T44). Le 1er janvier à 00h30 à Berlin, l'heure
  //  UTC est encore le 31 décembre : `toISOString` aurait rendu le 1er du mois
  //  PRÉCÉDENT, et la borne du Verlauf aurait figé un mois de trop — en hiver
  //  comme en été, l'Allemagne est toujours en avance sur UTC.
  const d = heute == null || heute instanceof Date ? (heute || new Date()) : null;
  if (!d) return `${String(heute).slice(0, 7)}-01`;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
}
