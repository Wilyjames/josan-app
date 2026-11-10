// PARCOURS 095 (11.11.2026) — outil des bancs : sortir d'App.jsx le CORPS
// d'une fonction de l'écran « Anträge » et l'EXÉCUTER avec des doublures.
// On ne juge pas le texte de la source : on joue le code tel qu'il est livré.
import { readFileSync } from "node:fs";

export const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

/** Le texte entre `debut` (inclus) et la première occurrence de `fin` qui suit (incluse). */
export function ausschnitt(debut, fin, ab = 0) {
  const i = APP.indexOf(debut, ab);
  if (i < 0) throw new Error("introuvable dans App.jsx : " + debut.slice(0, 60));
  const j = APP.indexOf(fin, i + debut.length);
  if (j < 0) throw new Error("fin introuvable après : " + debut.slice(0, 60));
  return APP.slice(i, j + fin.length);
}

/** Évalue `code` (une expression) avec les noms de `umgebung` en portée. */
export function auswerten(code, umgebung) {
  const namen = Object.keys(umgebung);
  // eslint-disable-next-line no-new-func
  return new Function(...namen, `"use strict"; return (${code});`)(...namen.map((n) => umgebung[n]));
}
