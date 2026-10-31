// ============================================================
//  30.10.2026 · K1-KLEIN — EINE JS-ZAHL IST KEIN DEUTSCHER TEXT.
//
//  BEFUND (K1-LN-ZUSCHLAG, #43 6533608860, gegengeprüft vom K3-Prüfer
//  6533882368) : `zahlSchreiben(5.625)` ergab « 5625 ». `zahlVon` machte aus
//  der ZAHL 5.625 erst den TEXT « 5.625 » und las ihn dann nach deutscher
//  Regel : drei Ziffern nach dem Punkt = Tausenderpunkt. Ein Faktor 1000 auf
//  einem Kundenblatt (5,625 m³ → 5625). Die gleiche Regel steht in
//  `nachweis.js#zahlVon` und in `checkliste.js#sollMenge`.
//
//  DIE ÄNDERUNG, AN DER QUELLE : eine JS-Zahl wird als Zahl genommen (endlich
//  und nicht negativ, sonst `null` wie bisher) ; nur TEXT wird nach deutscher
//  Regel gelesen. `zahlSchreiben` behält bis zu DREI Nachkommastellen
//  (vorher auf zwei gerundet) und bleibt sonst wie es war : « 350 », « 8,5 »,
//  kein Tausenderpunkt (« 1234,5 »).
// ============================================================
import { describe, it, expect } from "vitest";
import { zahlSchreiben, zahlVon as zahlVonMaterial } from "../lnwMaterial.js";
import { zahlVon as zahlVonNachweis } from "../nachweis.js";
import { sollText } from "../checkliste.js";

describe("zahlSchreiben : bis zu drei Nachkommastellen, nie ein Faktor 1000", () => {
  it("5.625 → « 5,625 », 7.529 → « 7,529 »", () => {
    expect(zahlSchreiben(5.625)).toBe("5,625");
    expect(zahlSchreiben(7.529)).toBe("7,529");
    expect(zahlSchreiben(0.125)).toBe("0,125");
  });
  it("das bestehende Format bleibt : « 2 », « 8,5 », « 350 », « 1234,5 », kein Tausenderpunkt", () => {
    expect(zahlSchreiben(2)).toBe("2");
    expect(zahlSchreiben(8.5)).toBe("8,5");
    expect(zahlSchreiben(350)).toBe("350");
    expect(zahlSchreiben(1234.5)).toBe("1234,5");
    expect(zahlSchreiben(1000)).toBe("1000");
    expect(zahlSchreiben(0.1 + 0.2)).toBe("0,3");
  });
  it("Text wird weiter nach deutscher Regel gelesen", () => {
    expect(zahlSchreiben("5,625")).toBe("5,625");
    expect(zahlSchreiben("1.234,5")).toBe("1234,5");
    expect(zahlSchreiben("1.500")).toBe("1500");
    expect(zahlSchreiben("8.5")).toBe("8,5");
  });
  it("was keine Menge ist, bleibt leer", () => {
    for (const v of [null, undefined, "", -2, NaN, Infinity, true, "abc"]) expect(zahlSchreiben(v)).toBe("");
  });
});

describe("zahlVon (lnwMaterial, nachweis) : eine Zahl bleibt die Zahl", () => {
  for (const [name, zahlVon] of [["lnwMaterial", zahlVonMaterial], ["nachweis", zahlVonNachweis]]) {
    it(`${name} : 5.625 → 5.625 ; « 5.625 » (Text) → 5625 ; -1, NaN, Infinity → null`, () => {
      expect(zahlVon(5.625)).toBe(5.625);
      expect(zahlVon(1.234)).toBe(1.234);
      expect(zahlVon(2)).toBe(2);
      expect(zahlVon("5.625")).toBe(5625);
      expect(zahlVon("5,625")).toBe(5.625);
      expect(zahlVon(-1)).toBe(null);
      expect(zahlVon(NaN)).toBe(null);
      expect(zahlVon(Infinity)).toBe(null);
      expect(zahlVon(false)).toBe(null);
    });
  }
});

describe("checkliste#sollText : dieselbe Regel", () => {
  it("eine Zahl 5.625 bleibt 5,625 M ; Text « 1.500 » bleibt 1500", () => {
    expect(sollText([{ menge: 5.625, einheit: "M" }])).toBe("5,625 M");
    expect(sollText([{ menge: 2.5, einheit: "M" }, { menge: 3.125, einheit: "M" }])).toBe("5,625 M");
    expect(sollText([{ menge: "1.500", einheit: "M" }])).toBe("1500 M");
  });
});
