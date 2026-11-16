// B3 · M17 : Material endet ohne eigenen Randabstand — den Abstand unten gibt allein die Schale (--sp-6 am .macontent).
// Vorher : ein 6-px-Füller + 14 px Spaltenabstand = 20 px zu viel (52 statt 32 px unter der letzten Karte, Palette 34).
// Mutant : der alte Füller muss ROT sein.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const quelle = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "MaterialMa.jsx"), "utf8");
const sauber = (q) => !/\{verl\}\s*<div style=\{\{ height: "6px" \}\} \/>/.test(q);

describe("M17 · Material : kein Füller am Seitenende", () => {
  it("nach {verl} folgt kein <div style height 6px>", () => { expect(sauber(quelle)).toBe(true); });
  it("Mutant : der alte Füller ist ROT", () => {
    expect(sauber(quelle.replace("{verl}\n", '{verl}\n            <div style={{ height: "6px" }} />\n'))).toBe(false);
  });
});
