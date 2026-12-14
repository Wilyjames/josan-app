// ============================================================
//  HOTFIX 14.12 (propriétaire, via Z1) — clé client `hotfix:texte_1214`. Fiche : docs/schalter/hotfix-texte-1214.md.
//
//  « Les durées s'écrivent 7,5 Std., jamais 7,5 h. » L'unité « h » n'a PAS de formateur commun : elle est écrite en dur
//  derrière le nombre dans ~80 fichiers (dont 24 endroits de legacy/App.jsx, où aucune ligne ne s'ajoute). La source
//  commune de tous ces écrans est donc le RENDU : un seul passage, ici, sur les nœuds texte affichés.
//  Sous la clé (« an ») :
//   · « 7,5 h », « 24 h », « 312,5 h », « 5h », « 7:30 h » → « 7,5 Std. », « 24 Std. », « 312,5 Std. », « 5 Std. », « 7:30 Std. » ;
//     une heure d'horloge (« 7:30 », « 07:30 Uhr ») ne bouge pas : elle n'a pas de « h » ;
//   · « 7 Std.. » → « 7 Std. » (jamais deux points) ;
//   · « im Regler » → « in der Zwilling-Steuerung » (le nom du menu depuis nav:ordnung_premium_1214) ; identifiants intacts.
//  La PAIE reste sur l'ancien chemin : les vues de paie (PAIE_VIEWS) et tout ce qui est dans une zone de paie ne sont
//  jamais réécrits ; les exports (DATEV, Stundenzettel, PDF, CSV, impression) ne passent pas par le DOM de l'app et
//  gardent leur « h ». Les champs de saisie (input, textarea, contenteditable) ne sont jamais touchés.
//  AUS (absente, « aus », autre valeur, carte illisible) : rien n'est appelé — l'app d'aujourd'hui, bit pour bit.
//  Pur : aucun React, aucun DOM (le branchement DOM est dans modules/gemeinsam/hfTexte1214.js).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const HF_TEXTE_SCHALTER = "hotfix:texte_1214";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function hfTexteAn() {
  try { return schalterAn(HF_TEXTE_SCHALTER) === true; } catch { return false; }
}

/** Les vues de la paie (Lohn & Gehalt, Abwesenheiten) : jamais réécrites. */
export const PAIE_VIEWS = Object.freeze(["lohnauto", "lohnmonat", "lohn", "loehne", "abwesenheiten"]);
export const istPaieView = (view) => PAIE_VIEWS.includes(view);

// Un nombre (entier, « 7,5 », « 1.234,5 », « 7:30 ») suivi de « h » seul : pas une lettre, pas un chiffre après
// (« 24 h/W » oui, « 5 hPa », « 3 Hz », « 7 h30 », « B4h » non). Le point qui suit (« 11 h. ») est absorbé par « Std. ».
const ZAHL_H = /(?<![\p{L}\p{N}_.,:])(\d(?:[\d.,:]*\d)?)([ \u00a0\u202f]?)h(?![\p{L}\p{N}_])(\.(?!\d))?/gu;
// Le morceau d'après, quand React a coupé « {x} h » en deux nœuds : « h », « h · … », « h)».
const KOPF_H = /^([ \u00a0\u202f]?)h(?![\p{L}\p{N}_])(\.(?!\d))?/u;
// « Std.. » (une phrase qui finit par « … Std. » suivie d'un point) : un seul point. « Std... » (points de suite) reste.
const STD_PUNKT = /\bStd\.\.(?!\.)/g;
const REGLER = /\b([Ii])m Regler\b/g;

/** Le texte avec ses durées en « Std. ». `vorher` : le texte du nœud précédent (même parent), s'il y en a un. */
export function stdEinheit(text, vorher = "") {
  if (typeof text !== "string" || (!text.includes("h") && !text.includes("."))) return text;
  let t = text.replace(STD_PUNKT, "Std.").replace(ZAHL_H, (_, z, sp) => `${z}${sp || " "}Std.`);
  if (typeof vorher === "string" && /(?:^|[^\p{L}\p{N}_])[\d.,:\u2212-]*\d[ \u00a0\u202f]?$/u.test(vorher)) {
    t = t.replace(KOPF_H, (_, sp) => `${/[ \u00a0\u202f]$/.test(vorher) ? "" : sp || " "}Std.`);
  }
  if (typeof vorher === "string" && /\bStd\.$/.test(vorher)) t = t.replace(/^\.(?!\.)/, "");   // « {x} Std. » puis « . »
  return t;
}

/** « im Regler » → « in der Zwilling-Steuerung » (le mot affiché ; jamais un identifiant). */
export function reglerWort(text) {
  return typeof text === "string" && text.includes("m Regler") ? text.replace(REGLER, (_, i) => `${i === "I" ? "In" : "in"} der Zwilling-Steuerung`) : text;
}

/** Les deux réécritures, dans l'ordre. */
export function texteNeu(text, vorher = "") { return reglerWort(stdEinheit(text, vorher)); }
