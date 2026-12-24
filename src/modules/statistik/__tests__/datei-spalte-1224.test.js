// 24.12.2026 — un montant lu en partie le dit aussi dans le fichier ; tout lu : la même valeur, le même type.
import { describe, it, expect } from "vitest";
import { breiteFuerDatei, spalteFuerDatei } from "../dateiSpalte1224.js";
import { rentabilitaetCsv } from "../logic.js";

describe("spalteFuerDatei", () => {
  it("tout lu : rien ne change", () => { expect(spalteFuerDatei({ kraftstoff: 1.5 }, "kraftstoff", 1.5)).toBe(1.5); expect(spalteFuerDatei({ ohne: ["material"] }, "kraftstoff", 0)).toBe(0); expect(spalteFuerDatei(null, "kraftstoff", null)).toBe(null); });
  it("rien lu, lu en partie", () => {
    expect(spalteFuerDatei({ ohne: ["kraftstoff"], kraftstoff: 0 }, "kraftstoff", 0)).toBe("nicht gelesen");
    expect(spalteFuerDatei({ ohne: ["kraftstoff"], kraftstoff: 0.48 }, "kraftstoff", 0.48)).toBe("0,48 € (nicht alles gelesen)");
    expect(spalteFuerDatei({ ohne: ["kraftstoff"], kraftstoff: 0.48 }, "kraftstoff", "0,48")).toBe("0,48 (nicht alles gelesen)");
  });
  it("Excel : la colonne s'élargit seulement où le mot se tient", () => {
    const b = [26, 20, 14, 14, 14, 14, 14, 14, 14, 14, 14, 10]; expect(b.map(breiteFuerDatei({}))).toEqual(b); expect(b.map(breiteFuerDatei(null))).toEqual(b);
    expect(b.map(breiteFuerDatei({ ohne: ["kraftstoff"] }))).toEqual([26, 20, 14, 14, 34, 14, 14, 14, 14, 34, 34, 34]);
  });
  it("CSV : la ligne et la Summe", () => {
    const z = { baustelle: "Muster", kunde: "", erloes: 10, lohn: 1, kraftstoff: 0.48, material: 0, unterkunft: 0, sonstige: 0, pauschalUmlage: 0, kosten: 1.48, gewinn: 8.52, marge: 85 };
    const ganz = rentabilitaetCsv({ zeilen: [z], summe: { ...z } }), teil = rentabilitaetCsv({ zeilen: [{ ...z, ohne: ["kraftstoff"] }], summe: { ...z, ohne: ["kraftstoff"] } });
    expect(ganz).not.toContain("gelesen"); expect(teil.match(/0,48 € \(nicht alles gelesen\)/g)).toHaveLength(2);
    expect(teil.replaceAll("0,48 € (nicht alles gelesen)", "0,48")).toBe(ganz);
  });
});
