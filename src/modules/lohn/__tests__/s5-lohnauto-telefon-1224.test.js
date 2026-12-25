import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const css = readFileSync("src/modules/lohn/lohnAutoZiele.css", "utf8");
const jsx = readFileSync("src/modules/planenSmart/pruefung/PruefSmart.jsx", "utf8");
const block = css.match(/@media screen and \(max-width: 620px\) \{([\s\S]*?)\n\}/)?.[1] || "";

describe("Lohn (automatisch) am Handy: der Monat kommt früher", () => {
  it("Erinnerungen nebeneinander, die Schrift darf umbrechen", () => {
    expect(block).toMatch(/\.lohn-pruef \.psp-geste \{ display: flex; flex-wrap: wrap/);
    expect(block).toMatch(/\.psp-geste button \{[^}]*white-space: normal/);
  });
  it("« Kommt wieder » rollt erst über dreißig Zeilen (25.12 : wie am 17.12.), darunter bleibt die Liste ganz", () => {
    expect(block).toMatch(/\.pa-gedaechtnis > \.kf-liste:has\(> :nth-child\(31\)\) \{ max-height: 12rem; \}/);
  });
  it("nichts wird versteckt, nur das Handy ist betroffen", () => {
    expect(block).not.toMatch(/display:\s*none|visibility|overflow:\s*hidden/);
  });
  it("die Klassen gibt es im Schirm", () => {
    for (const k of ["psp-geste", "psp-mehr", "psp-satz"]) expect(jsx).toContain(k);
  });
});
