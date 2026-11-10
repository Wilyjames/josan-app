// AUDIT 10.11.2026 · URLAUB m1 — Urlaub von 26.11 bis 24.11 → « ⚠ kein gültiges Datum — … Bis: 2026-11-24 » (la
// date est valide). Le texte juste « Bis-Datum liegt vor Von-Datum. » n'était jamais atteint. ROUGE sur b3166c1009.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abwesenheitDatumFehler } from "../logic.js";

describe("Urlaub m1 · la période à l'envers se dit comme telle", () => {
  it("① le verdict porte son motif", () => {
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "2026-11-26", bis: "2026-11-24" }))
      .toEqual({ feld: "bis", wert: "2026-11-24", grund: "bis_vor_von" });
    expect(abwesenheitDatumFehler({ typ: "urlaub", von: "20261-11-26", bis: "" }).grund).toBeUndefined();
  });
  it("② les quatre écrans/portes le traduisent en « Bis-Datum liegt vor Von-Datum. »", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('const datumFehlerWort=(f)=>f&&f.grund==="bis_vor_von"?tt("Bis-Datum liegt vor Von-Datum."):');
    const MA = readFileSync(new URL("../../ma-einreichen/MaC2Antrag.jsx", import.meta.url), "utf8");
    expect(MA).toContain('f && f.grund === "bis_vor_von" ? tt("Bis-Datum liegt vor Von-Datum.")');
    const ZB = readFileSync(new URL("../../zeitbefund/repository.js", import.meta.url), "utf8");
    expect(ZB).toContain('dFehler.grund === "bis_vor_von" ? tt("Bis-Datum liegt vor Von-Datum.")');
  });
});
