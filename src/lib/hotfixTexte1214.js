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
//   · trois libellés du menu (MENU_WORT : « Bestätigungen » de Personal, « Kosten », « Medizin. Unterlagen ») ;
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
// Un trait d'union après (« 24h-Service », « 8-h-Minimum ») : un mot composé, laissé tel quel.
const ZAHL_H = /(^|[^\p{L}\p{N}_.,:])(\d(?:[\d.,:]*\d)?)([ \u00a0\u202f]?)h(?![\p{L}\p{N}_-])(\.(?!\d))?/gu;   // hf-ios : sans lookbehind (Safari < 16.4) — le caractère d'avant est capturé et rendu
// Le morceau d'après, quand React a coupé « {x} h » en deux nœuds : « h », « h · … », « h)».
const KOPF_H = /^([ \u00a0\u202f]?)h(?![\p{L}\p{N}_-])(\.(?!\d))?/u;
// « H:MM h » est une DURÉE dans l'app (fmtH : « 7:30 h », « 15:00 h netto », jamais de zéro devant) — sauf deux cas
// d'HEURE d'horloge, laissés tels quels : un zéro devant (« 06:30 h », « 07:00 h » : saisies d'import, Treffpunkt) et
// un mot d'heure juste avant (« um 22:00 h », « ab 6:30 h », « Treffpunkt 6:30 h », « Beginn: 7:00 h »).
const UHR_NULL = /^0\d:\d{2}$/;
const UHR_WORT = /(?:^|[^\p{L}])(?:um|ab|bis|gegen|Treff(?:punkt)?|Beginn|Start|Ende|Schichtbeginn|Uhrzeit|Abfahrt|Ankunft)\s*:?\s*$/iu;
const istUhrzeit = (zahl, davor) => /^\d{1,2}:\d{2}$/.test(zahl) && (UHR_NULL.test(zahl) || UHR_WORT.test(davor));
// « Std.. » (une phrase qui finit par « … Std. » suivie d'un point) : un seul point. « Std... » (points de suite) reste.
const STD_PUNKT = /\bStd\.\.(?!\.)/g;
const REGLER = /\b([Ii])m Regler\b/g;

/** Le texte avec ses durées en « Std. ». `vorher` : le texte du nœud précédent (même parent), s'il y en a un. */
export function stdEinheit(text, vorher = "") {
  if (typeof text !== "string" || (!text.includes("h") && !text.includes("."))) return text;
  let t = text.replace(STD_PUNKT, "Std.").replace(ZAHL_H, (m, vor, z, sp, _p, off, ganz) => (istUhrzeit(z, String(vorher || "") + ganz.slice(0, off + vor.length)) ? m : `${vor}${z}${sp || " "}Std.`));
  const vz = typeof vorher === "string" ? /(\d(?:[\d.,:]*\d)?)[ \u00a0\u202f]?$/.exec(vorher) : null;
  if (vz && !istUhrzeit(vz[1], vorher.slice(0, vz.index)) && /(?:^|[^\p{L}\p{N}_])[\d.,:\u2212-]*\d[ \u00a0\u202f]?$/u.test(vorher)) {
    t = t.replace(KOPF_H, (_, sp) => `${/[ \u00a0\u202f]$/.test(vorher) ? "" : sp || " "}Std.`);
  }
  if (typeof vorher === "string" && /\bStd\.$/.test(vorher)) t = t.replace(/^\.(?!\.)/, "");   // « {x} Std. » puis « . »
  return t;
}

/** « im Regler » → « in der Zwilling-Steuerung » (le mot affiché ; jamais un identifiant). */
export function reglerWort(text) {
  return typeof text === "string" && text.includes("m Regler") ? text.replace(REGLER, (_, i) => `${i === "I" ? "In" : "in"} der Zwilling-Steuerung`) : text;
}

// Libellés du menu (et des pastilles qui portent la même vue) : trois entrées ambiguës ou abrégées, relevées au banc
// (ueberlauf.mjs, menu chefin). Seul le libellé EXACT d'aujourd'hui, sous un élément [data-view=<vue>], change ;
// les identifiants de vue, les droits (rechteKatalog) et la recherche ne bougent pas.
//   · « Bestätigungen » existe deux fois (Kommunikation = Einsatz-Bestätigungen ; Personal = l'historique d'une personne) ;
//   · « Kosten » seul, sous Personal, à côté de « Kfz-Kosten » et « Kosten & Erlöse » ;
//   · « Medizin. Unterlagen » : la seule abréviation du menu (tient en 248 de large, vérifié au banc).
export const MENU_WORT = Object.freeze({
  bestaetigungen: Object.freeze(["Bestätigungen", "Bestätigungen je Person"]),
  kosten: Object.freeze(["Kosten", "Personalkosten"]),
  medizinisch: Object.freeze(["Medizin. Unterlagen", "Medizinische Unterlagen"]),
});

/** Le libellé de menu de la vue `view` : seul le texte exact d'aujourd'hui (espaces autour gardés) est remplacé. */
export function menuWort(view, text) {
  const w = typeof view === "string" && Object.prototype.hasOwnProperty.call(MENU_WORT, view) ? MENU_WORT[view] : null;
  if (!w || typeof text !== "string" || text.trim() !== w[0]) return text;
  return text.replace(w[0], w[1]);
}

/** Les deux réécritures, dans l'ordre. */
export function texteNeu(text, vorher = "") { return reglerWort(stdEinheit(text, vorher)); }
