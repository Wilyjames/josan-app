// ============================================================
//  04.11.2026 · Business-Audit, lot C — AUD-D17-301 / AUD-D10-305b.
//  « Kosten gesamt: 42930,00 € », « LAGERWERT 23325,00 € » : `euro()` ne
//  groupait pas les milliers, alors que la KPI voisine (Lohn, `euroTausend`)
//  disait « 2.556,80 € ». UNE autorité, un seul format allemand partout :
//  « 1.234,56 € ». Même arrondi (`toFixed`), même signe, même « 0,00 € ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { euro, euroTausend, euroOderStrich } from "../format.js";

describe("AUD-D17-301 · euro() groupe les milliers (de-DE)", () => {
  it("les montants à quatre chiffres et plus portent le point de milliers", () => {
    expect(euro(42930)).toBe("42.930,00 €");
    expect(euro(1234.5)).toBe("1.234,50 €");
    expect(euro(2117112.93)).toBe("2.117.112,93 €");
    expect(euro(-35203.92)).toBe("-35.203,92 €");
    expect(euro("23325")).toBe("23.325,00 €");
  });
  it("le reste ne bouge pas : petits montants, illisible, centimes", () => {
    expect(euro(999.99)).toBe("999,99 €");
    expect(euro(0)).toBe("0,00 €");
    expect(euro(null)).toBe("0,00 €");
    expect(euro(250.49)).toBe("250,49 €");
    expect(euro(-5)).toBe("-5,00 €");
  });
  it("une seule source : euroTausend et euroOderStrich rendent euro()", () => {
    for (const v of [0, 7.1, 1234.5, -98765.432, 1e6]) expect(euroTausend(v)).toBe(euro(v));
    expect(euroOderStrich(4321)).toBe("4.321,00 €");
    expect(euroOderStrich(null)).toBe("—");
    const src = readFileSync(new URL("../format.js", import.meta.url), "utf8");
    expect((src.match(/toFixed\(2\)\.replace\("\.",","\)/g) || []).length, "une seconde fabrique d'euro").toBe(1);
  });
});
