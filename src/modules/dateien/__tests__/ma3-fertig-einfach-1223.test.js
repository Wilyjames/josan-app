// MA-3 23.12 — « Meine Unterschriften » : un document fini parle simplement au Mitarbeiter, sans bouton mort.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const q = readFileSync("src/modules/dateien/components/DokumentAnsicht.jsx", "utf8");
describe("Fertiges Dokument beim Mitarbeiter", () => {
  it("kein Knopf « In der App unterschreiben », wenn nichts mehr zu tun ist", () => {
    expect(q).toContain("const maFertig = einfach && eingefroren;");
    expect(q).toMatch(/typeof onUnterschreiben === "function" && !maFertig &&\s*<button/);
    expect(q).toContain('maFertig ? (d.zustand === "unterschrieben" ? tt("Fertig unterschrieben. Du musst nichts mehr tun.")');
  });
  it("einfache Worte statt « verkettete Version » ; das Büro behält seinen Satz", () => {
    expect(q).toMatch(/\{einfach \? \(eingefroren \? tt\("Dieses Dokument ist fertig und bleibt so\./);
    expect(q).toContain("eine Korrektur entsteht als neue, verkettete Version.");
  });
});
