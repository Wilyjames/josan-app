// MA-TELEFON 23.12 — die Antwort auf « Meinen Standort senden » verdeckte als Toast den Knopf « 112 ».
import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
const q = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const blatt = q.slice(q.indexOf("function NotfallBlatt("), q.indexOf("export function ProblemBlatt("));
describe("Notfall-Blatt", () => {
  it("die Antwort steht im Blatt, unter der 112", () => {
    expect(blatt).toContain("toast: sagen");
    expect(blatt.indexOf('href="tel:112"')).toBeGreaterThan(0);
    expect(blatt.indexOf('data-testid="notfall-antwort"')).toBeGreaterThan(blatt.indexOf('href="tel:112"'));
  });
  it("ist das Blatt zu, bleibt der Toast : die Antwort geht nie verloren", () => {
    expect(blatt).toMatch(/offen\.current \? setAntwort\(\{ text, typ \}\) : toast\(text, typ\)/);
  });
});
