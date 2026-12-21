// ============================================================
//  M3 · 11.11.2026 · PR-verw-l-06 (invalidation :has) — MARQUE DE RACINE.
//
//  Les feuilles Controlling (src/styles/refonte/controlling.js) reconnaissaient
//  quatre écrans par `.kf-lt.stk:has(…)` : `.st-sortl`, `> .sec tr[data-baustelle]`,
//  `.ki-tabelle`, `> .sec > .sec-b > .st-form:not([style])`. Un `:has()` hors du
//  composé final verse les traits de la cible (`td`, `button`, `:not(.kpi)`…) dans
//  l'ensemble d'invalidation `:has` du navigateur : une frappe dans n'importe quel
//  filtre restylait alors tout le document (Material : 15 364 éléments sur 15 469).
//
//  Ici, l'élément témoin pose lui-même un attribut sur CHAQUE racine `.kf-lt.stk`
//  qui le contient (exactement ce que `:has` testait), et l'enlève quand il part.
//  Un compteur par racine et par attribut : plusieurs témoins, un seul attribut.
//  Les feuilles lisent `[data-rf-…]` : aucune règle `:has` hors sujet, mêmes cibles,
//  même spécificité (voir controlling.js, liste HAS). Sert aussi à `.side` (App.jsx MaViewSwitch → side.js).
// ============================================================
import { useState } from "react";

const ZAEHLER = new WeakMap();

function setze(wurzel, attr, d) {
  let m = ZAEHLER.get(wurzel);
  if (!m) ZAEHLER.set(wurzel, (m = new Map()));
  const n = Math.max(0, (m.get(attr) || 0) + d);
  m.set(attr, n);
  if (n > 0) wurzel.setAttribute(attr, "");
  else wurzel.removeAttribute(attr);
}

// Les racines `.kf-lt.stk` qui contiennent `el` et que `passt(el, wurzel)` accepte.
export function wurzelnVon(el, passt, wurzel = ".kf-lt.stk") {
  const aus = [];
  for (let w = el && el.parentElement ? el.parentElement.closest(wurzel) : null; w; w = w.parentElement ? w.parentElement.closest(wurzel) : null) {
    if (!passt || passt(el, w)) aus.push(w);
  }
  return aus;
}

// `> .sec …` : l'élément vit sous un enfant direct `.sec` de la racine.
export const unterSecKind = (el, w) => {
  for (let x = el; x && x !== w; x = x.parentElement) if (x.parentElement === w) return x.classList.contains("sec");
  return false;
};

// `> .sec > .sec-b > .st-form:not([style])`
export const stFormKette = (el, w) => {
  const b = el.parentElement, s = b && b.parentElement;
  return !el.hasAttribute("style") && !!b && b.classList.contains("sec-b") && !!s && s.classList.contains("sec") && s.parentElement === w;
};

// Fabrique la ref de rappel : un compteur de marques propre à ce témoin.
function machMarke(attr, passt, wurzel) {
  let markiert = [];
  return (el) => {
    for (const w of markiert) setze(w, attr, -1);
    markiert = el ? wurzelnVon(el, passt, wurzel) : [];
    for (const w of markiert) setze(w, attr, +1);
  };
}

/** Ref de rappel stable : marque les racines tant que l'élément est monté.
 *  Bâtie sur l'init paresseuse de useState, sans useCallback : 134 bancs mockent
 *  react sans useCallback (c-stat-05, levée (b) de A.chef-train …fj4r). useRef
 *  seul ne passe pas eslint (react-hooks/refs : lecture de ref au rendu). Elle garde la même
 *  identité pendant toute la vie du composant, donc React ne la rappelle pas à
 *  chaque rendu.
 *  attr, passt et wurzel sont FIGÉS au montage : tous les appelants passent des
 *  constantes (un littéral, une fonction du module). */
export function useWurzelMarke(attr, passt, wurzel = ".kf-lt.stk") {
  const [marke] = useState(() => machMarke(attr, passt, wurzel));
  return marke;
}
