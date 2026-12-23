// A4 (23.12.2026) : chaque champ du protocole porte son nom ; la Schadensskizze ne demande pas une signature.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
const s = fs.readFileSync("src/modules/fuhrpark/josanSheet.jsx", "utf8"), pad = fs.readFileSync("src/components/SignaturPad.jsx", "utf8");
describe("Übergabeprotokoll", () => {
  it("les champs de saisie ont un aria-label", () => {
    const ohne = (s.match(/<(?:input className="inp"|ZahlFeld|DatumZeitFeld|textarea) [^>]*?(?:value=|list=)/g) || []);
    expect(ohne.length).toBeGreaterThanOrEqual(10);
    expect(ohne.filter((x) => !x.includes("aria-label="))).toEqual([]);
  });
  it("la surface de dessin dit « Schäden hier einzeichnen » ; les signatures gardent leur mot", () => {
    expect(s).toMatch(/<SignaturPad onChange=\{setSkizze\}[^>]*Schäden hier einzeichnen/);
    expect(pad).toContain('worte = ["Hier mit dem Finger unterschreiben", "unterschrieben"]');
  });
});
