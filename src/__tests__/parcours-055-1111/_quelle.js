// PARCOURS 055 (11.11.2026) — outil des bancs : sortir d'un fichier livré le
// CORPS d'une fonction et l'EXÉCUTER avec des doublures (même méthode que le
// parcours 095). On ne juge pas le texte de la source : on joue le code tel
// qu'il est livré. Le fichier lu n'est jamais modifié.
import { readFileSync } from "node:fs";
import { transformWithOxc } from "vite";

export const quelle = (rel) => readFileSync(new URL("../../" + rel, import.meta.url), "utf8");

/** Le texte entre `debut` (inclus) et la première occurrence de `fin` qui suit (incluse). */
export function ausschnitt(text, debut, fin) {
  const i = text.indexOf(debut);
  if (i < 0) throw new Error("introuvable : " + debut.slice(0, 70));
  const j = text.indexOf(fin, i + debut.length);
  if (j < 0) throw new Error("fin introuvable après : " + debut.slice(0, 70));
  return text.slice(i, j + fin.length);
}

/** Le même code, son JSX traduit par le traducteur du dépôt (React.createElement) : `new Function` ne lit pas le JSX. Rien d'autre ne change. */
export const ohneJsx = async (code) => (await transformWithOxc(`(${code});`, "ausschnitt.jsx", { jsx: { runtime: "classic" } })).code.trim().replace(/;$/, "");

/** Évalue `code` (une expression) avec les noms de `umgebung` en portée. */
export function auswerten(code, umgebung) {
  const namen = Object.keys(umgebung);
  return new Function(...namen, `"use strict"; return (${code});`)(...namen.map((n) => umgebung[n]));
}
