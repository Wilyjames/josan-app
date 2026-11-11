// revue 11.11 (abwesenheit H1) : un champ texte qui commence par = + - @ ne part pas comme formule vers Excel.
import { describe, it, expect } from "vitest";
import { csvFeld } from "../../lib/export/datev.js";

describe("csvFeld · injection de formule", () => {
  it("un nom commençant par =, +, -, @ est préfixé d'une apostrophe", () => {
    expect(csvFeld("=HYPERLINK(\"x\")")).toBe("\"'=HYPERLINK(\"\"x\"\")\"");
    expect(csvFeld("+49 Muster")).toBe("'+49 Muster");
    expect(csvFeld("-Muster")).toBe("'-Muster");
    expect(csvFeld("@Muster")).toBe("'@Muster");
  });
  it("les montants et les nombres restent des nombres", () => {
    expect(csvFeld("-12,50")).toBe("-12,50");
    expect(csvFeld("+3")).toBe("+3");
    expect(csvFeld("-1.234,56")).toBe("-1.234,56");
    expect(csvFeld(-5)).toBe("-5");
  });
  it("le reste ne change pas", () => {
    expect(csvFeld("Max Muster")).toBe("Max Muster");
    expect(csvFeld("a;b")).toBe("\"a;b\"");
    expect(csvFeld(null)).toBe("");
  });
});
