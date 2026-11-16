// ============================================================
//  13.11.2026 · T31 (M3.css37) — UNE FENÊTRE SE DIT FENÊTRE, ET LE CLAVIER Y RESTE.
//
//  Les fenêtres `.modal` des modules n'avaient ni rôle, ni nom, ni focus :
//  un lecteur d'écran ne savait pas qu'une fenêtre s'était ouverte, et la
//  touche Tab partait derrière elle, dans l'écran masqué.
//  Ici, SANS hook (les fenêtres sont souvent rendues sous condition) :
//  - `dialogFokus` : référence-rappel ; à l'ouverture, le focus entre dans la
//    fenêtre (sauf si un champ à l'intérieur l'a déjà, ex. autoFocus) ;
//  - `dialogTab` : Tab et Maj+Tab tournent DANS la fenêtre (piège de focus) ;
//  - `dialogA11y(nom)` : les attributs à étaler sur le `<div className="modal">`.
//  Consigne M4 (14.11, train 41) : TOUT nouveau comportement derrière un
//  interrupteur AUS. `dialogA11y` lit donc `ui:barrierefrei` (le même que
//  modules/gemeinsam/barrierefrei.js) et rend {} tant qu'il est éteint :
//  sous AUS la fenêtre est rendue exactement comme aujourd'hui. Les deux
//  autres aides restent pures : ce sont les composants qui les appellent,
//  et ils ne les reçoivent que par `dialogA11y`.
//  Banc : src/lib/__tests__/t31-dialog-fokus.test.js
// ============================================================

import { barrierefreiAn } from "../modules/gemeinsam/barrierefrei.js";

const FOKUSSIERBAR = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Les éléments atteignables au clavier dans `el`, dans l'ordre du document. */
export function fokussierbare(el) {
  if (!el || typeof el.querySelectorAll !== "function") return [];
  return [...el.querySelectorAll(FOKUSSIERBAR)].filter((x) => !x.hidden && x.getAttribute("aria-hidden") !== "true");
}

/** Référence-rappel : à l'ouverture, le focus entre dans la fenêtre. */
export function dialogFokus(el) {
  if (!el || typeof el.focus !== "function") return;
  try {
    const doc = el.ownerDocument;
    if (doc && el.contains(doc.activeElement)) return;   // un champ (autoFocus) l'a déjà
    if (el.style && !el.style.outline) el.style.outline = "none";   // s-lib37 ② : pas de contour :focus-visible sur la boîte (tabIndex -1, jamais atteinte au Tab)
    el.focus({ preventScroll: true });
  } catch { /* un focus refusé ne casse pas la fenêtre */ }
}

/** onKeyDown : Tab et Maj+Tab tournent dans la fenêtre. */
export function dialogTab(e) {
  if (!e || e.key !== "Tab" || e.defaultPrevented) return;   // s-lib37 ① : une fenêtre fille a déjà agi
  const box = e.currentTarget;
  const liste = fokussierbare(box);
  if (!liste.length) { e.preventDefault(); return; }
  const doc = box.ownerDocument; const aktiv = doc && doc.activeElement;
  const erst = liste[0], letzt = liste[liste.length - 1];
  if (e.shiftKey && (aktiv === erst || aktiv === box)) { e.preventDefault(); letzt.focus(); }
  else if (!e.shiftKey && aktiv === letzt) { e.preventDefault(); erst.focus(); }
}

const LEER = Object.freeze({});

/** Les attributs d'une fenêtre : rôle, nom, focus, piège de Tab ; {} sous AUS. */
export function dialogA11y(name) {
  if (!barrierefreiAn()) return LEER;   // interrupteur AUS : la fenêtre ne change pas d'un attribut
  const a = { role: "dialog", "aria-modal": "true", tabIndex: -1, ref: dialogFokus, onKeyDown: dialogTab };
  if (name) a["aria-label"] = String(name);
  return a;
}
