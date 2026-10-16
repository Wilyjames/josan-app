// ============================================================
//  BUGS-947 · L04 · S048-6 (MEDIUM) — LE MONTANT QUI VALAIT ZERO.
//
//  Meme ligne que S048-1, pris par le cas qui fait le plus mal : un montant
//  INFERIEUR a un demi-euro. `Math.round(40 / 100)` vaut 0, donc 40 ct de
//  Kostenpositionen non attribuees s'annoncaient « 0,00 € » — un montant qui
//  se lit « rien a corriger » dans un constat qui demande justement qu'on
//  corrige.
// ============================================================
import { describe, it, expect } from "vitest";
import { diagnose } from "../../../lib/diagnose.js";

const befund = (kosten) => (diagnose({ kosten }).befunde || [])
  .find((b) => b.pruefung === "kosten_ohne_zuordnung");

describe("S048-6 · un montant sous le demi-euro ne s'affiche plus comme zero", () => {
  it("① 40 ct s'ecrivent « 0,40 € », pas « 0,00 € »", () => {
    expect(befund([{ id: "k1", betragCt: 40, baustelle: "" }]).text).toContain("0,40 €");
    expect(befund([{ id: "k1", betragCt: 40, baustelle: "" }]).text).not.toContain("0,00 €");
  });

  it("② 1 ct aussi, et il reste un constat a corriger", () => {
    const b = befund([{ id: "k1", betragCt: 1, baustelle: "" }]);
    expect(b.schwere).toBe("fehler");
    expect(b.text).toContain("0,01 €");
    expect(b.reparatur).toBe("fachlich");
  });

  it("③ et zero centime reste zero — on n'invente rien non plus", () => {
    expect(befund([{ id: "k1", betragCt: 0, baustelle: "" }]).text).toContain("0,00 €");
    expect(befund([{ id: "k1", baustelle: "" }]).text).toContain("0,00 €");
  });

  it("④ le compte des positions ne bouge pas", () => {
    expect(befund([{ id: "k1", betragCt: 40, baustelle: "" }]).betroffen).toEqual(["k1"]);
  });
});
