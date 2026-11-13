// ============================================================
//  13.11.2026 · T31 reste (M3.css37b) — UNE ÉTIQUETTE NOMME SON CHAMP,
//  UNE LIGNE CLIQUABLE SE PREND AU CLAVIER.
//
//  ① `bezug(id)` : une `<label className="lbl">` posée À CÔTÉ de son champ
//    (et non autour) ne le nommait pas : un lecteur d'écran lisait « Eingabe »,
//    un clic sur l'étiquette ne mettait pas le curseur dans le champ.
//    `{...bezug(id).lbl}` sur l'étiquette, `{...bezug(id).feld}` sur le champ.
//  ② `klickZeile(fn)` : une ligne `<div onClick>` ne se prenait pas au clavier.
//    `{...klickZeile(fn)}` à côté de son onClick : rôle bouton, Tab, Entrée/Espace.
//
//  ③ `fenster(nom)` / `schliessen()` : une fenêtre .modal se dit fenêtre (rôle, nom,
//    focus, Tab piégé — lib/dialogFokus.js, relu par s-lib37) ; le « × » se nomme.
//
//  Interrupteur `read_from["ui:barrierefrei"] = "an"`, STANDARD AUS :
//  AUS, les deux rendent {} — l'app d'aujourd'hui, octet pour octet.
//  Fiche : docs/schalter/ui-barrierefrei.md
//  Banc : src/modules/gemeinsam/__tests__/t31-barrierefrei.test.jsx
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { dialogA11y } from "../../lib/dialogFokus.js";
import { tt } from "../../i18n.js";

export const BARRIEREFREI_SCHALTER = "ui:barrierefrei";
const LEER = Object.freeze({});
const LEER_BEZUG = Object.freeze({ lbl: LEER, feld: LEER });

/** Le seul lecteur de l'interrupteur (standard AUS). */
export function barrierefreiAn() {
  try { return schalterAn(BARRIEREFREI_SCHALTER) === true; } catch { return false; }
}

/** Étiquette ↔ champ : { lbl: { htmlFor }, feld: { id } } sous EIN ; {} sous AUS. */
export function bezug(id) {
  if (!id || !barrierefreiAn()) return LEER_BEZUG;
  const k = "bf-" + String(id);
  return { lbl: { htmlFor: k }, feld: { id: k } };
}

/** Ligne cliquable : rôle bouton, atteignable au Tab, Entrée/Espace = clic ; {} sous AUS. */
export function klickZeile(fn) {
  if (typeof fn !== "function" || !barrierefreiAn()) return LEER;
  return {
    role: "button", tabIndex: 0,
    onKeyDown: (e) => {
      if (!e || e.target !== e.currentTarget) return;           // un champ ou un bouton DANS la ligne garde sa touche
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(e); }
    },
  };
}

/** Fenêtre .modal : rôle dialog, nom, focus, Tab piégé ; {} sous AUS. */
export function fenster(name) {
  return barrierefreiAn() ? dialogA11y(name) : LEER;
}

/** Bouton « × » : son nom « Schließen » ; {} sous AUS. */
export function schliessen() {
  return barrierefreiAn() ? { "aria-label": tt("Schließen") } : LEER;
}
