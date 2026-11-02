// R33 · UNTERKUNFT — die Dringlichkeit schrieb « Ersparnis 300,00 € (12.5 %) » :
// der Prozentsatz mit Dezimalpunkt neben einem Euro-Betrag mit Komma.
import { describe, it, expect } from "vitest";
import { dringlichkeit } from "../entscheidung.js";

describe("R33 — Prozent mit deutschem Komma", () => {
  it("12,5 %", () => {
    const d = dringlichkeit({ abfahrtDatum: "2026-11-10", heute: "2026-11-01",
      ersparnis: { empfehlung: "unterkunft", ersparnisEuro: 300, ersparnisProzent: 12.5 } });
    const g = d.gruende.find((x) => x.startsWith("Ersparnis"));
    expect(g).toMatch(/\(12,5 %\)$/);
  });
});
