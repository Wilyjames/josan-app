// B3 · R1 (css2) : der Fuß der Feuilles Konto, Detail, MaterialBlattBs, MaterialBlattPr ist auch bei 320×568 / quer erreichbar.
// Ursache : ein nacktes <div> als Kind von .mx-sheet (flex column) — Kopf/Körper/Fuß müssen DIREKTE Kinder sein → Fragment <>.
// Mutant (sh4) : das <div> zurück → ROT.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const lies = (n) => readFileSync(fileURLToPath(new URL("../" + n, import.meta.url)), "utf8");
const wurzel = (q) => /return \(\n {4}(<>|<div>)\n/.exec(q)[1];
describe("R1 · Feuille-Wurzel", () => {
  for (const f of ["TankBlattKonto", "TankBlattDetail", "MaterialBlattBs", "MaterialBlattPr"]) {
    it(f + " : Wurzel = Fragment", () => { expect(wurzel(lies(f + ".jsx"))).toBe("<>"); });
    it(f + " Mutant sh4 : nacktes <div> → ROT", () => {
      const q = lies(f + ".jsx"); const mut = q.replace("return (\n    <>\n", "return (\n    <div>\n");
      expect(mut).not.toBe(q); expect(wurzel(mut)).toBe("<div>");
    });
  }
});
