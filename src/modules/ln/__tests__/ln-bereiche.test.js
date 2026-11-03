// 03.11.2026 · Die fünf Bereiche des LN-Moduls — kein Reiter fällt weg.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { LN_BEREICHE, LN_REITER_LABEL, bereichVon, ersterReiter, bereichZahlen } from "../lnBereiche.js";

const SRC = readFileSync("src/modules/ln/components/LnManagementView.jsx", "utf8");
const SEGS = [...new Set([...SRC.matchAll(/seg === "([a-z]+)"/g)].map((m) => m[1]))];

describe("LN-Bereiche", () => {
  it("jeder Reiter des Schirms gehört zu GENAU einem Bereich", () => {
    for (const s of SEGS) expect(LN_BEREICHE.filter((b) => b.segs.includes(s)).length, s).toBe(1);
    expect(LN_BEREICHE.flatMap((b) => b.segs).sort()).toEqual([...SEGS].sort());
  });
  it("jeder Reiter-Knopf trägt seinen Bereich", () => {
    for (const s of SEGS) expect(SRC, s).toContain(`<button className={seg === "${s}" ? "on" : ""} data-gruppe="${bereichVon(s)}"`);
  });
  it("jeder Reiter hat sein Wort, wie im Band", () => {
    for (const s of SEGS) expect(SRC, s).toContain(`tt("${LN_REITER_LABEL[s].replace(" · ", " · ")}")`.replace('tt("Ausgabe · Rückgabe")', 'tt("Ausgabe · Rückgabe")'));
  });
  it("der Standard-Reiter liegt in « Zuordnung », ein fehlender Reiter wird übersprungen", () => {
    expect(bereichVon("zeitraum")).toBe("zuordnung");
    expect(ersterReiter("eingang")).toBe("ar");
    expect(ersterReiter("zuordnung", (s) => s !== "zeitraum")).toBe("dossier");
  });
  it("die offene Arbeit je Bereich", () => {
    expect(bereichZahlen({ zuPruefen: 2, ohneLn: 3, rechnungen: 1, tankbelege: 4 })).toEqual({ eingang: 2, zuordnung: 3, vorbereitung: 0, abrechnung: 5, archiv: 0 });
  });
});
