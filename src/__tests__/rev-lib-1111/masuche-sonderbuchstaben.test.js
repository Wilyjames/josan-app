// revue 11.11 (gemeinsam H1) : « Yildiz » trouve « Yıldız », « Lukasz » trouve « Łukasz ».
import { describe, it, expect } from "vitest";
import { suchFalten, maPasst } from "../../lib/maSuche.js";

describe("maSuche : les lettres sans décomposition NFD se plient aussi", () => {
  it("plie ı ł ø đ æ œ en lettres latines simples", () => {
    expect(suchFalten("Yıldız")).toBe("yildiz");
    expect(suchFalten("Łukasz")).toBe("lukasz");
    expect(suchFalten("Søren Đorđević")).toBe("soren dordevic");
    expect(suchFalten("Lærke Œuvre")).toBe("laerke oeuvre");
  });
  it("taper sans la lettre spéciale retrouve la fiche, et dans l'autre sens", () => {
    expect(maPasst({ name: "Ayşe Yıldız" }, "yildiz")).toBe(true);
    expect(maPasst({ name: "Łukasz Nowak" }, "Lukasz")).toBe(true);
    expect(maPasst({ name: "Lukasz Nowak" }, "Łukasz")).toBe(true);
    expect(maPasst({ name: "Łukasz Nowak" }, "Lucas")).toBe(false);
  });
  it("le reste ne change pas (accents, ß)", () => {
    expect(suchFalten("Dylan Rühl, Straße")).toBe("dylan ruhl strasse");
  });
});
