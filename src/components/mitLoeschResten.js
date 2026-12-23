// 23.12.2026 — pose la ligne « Nicht fertig gelöscht » au-dessus de « Mein Zwilling » (tagesbericht/index.js). Rien à dire : l'écran d'hier.
import { createElement, Fragment } from "react";
import LoeschResteKarte from "./LoeschResteKarte.jsx";
export function mitLoeschResten(Schirm) {
  return function MeinZwillingMitLoeschResten(props) { return createElement(Fragment, null, createElement(LoeschResteKarte), createElement(Schirm, props)); };
}
