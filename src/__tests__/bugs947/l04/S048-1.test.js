// ============================================================
//  BUGS-947 · L04 · S048-1 (MEDIUM) — LES CENTIMES PARTAIENT AVANT L'EURO.
//
//  Le controle ④ de la Diagnose (src/lib/diagnose.js) annonce le montant des
//  Kostenpositionen sans Baustelle. Il ecrivait
//      euro(Math.round(summeCt / 100))
//  `euro()` prend des EUROS et en affiche DEUX decimales ; le `Math.round`
//  pose devant lui jetait donc les centimes avant qu'euro les ecrive.
//
//  149 ct s'affichaient « 1,00 € ». Et c'est la phrase meme qui reproche a la
//  Statistik d'etre fausse qui portait un montant faux.
// ============================================================
import { describe, it, expect } from "vitest";
import { diagnose } from "../../../lib/diagnose.js";

const texte = (kosten) => (diagnose({ kosten }).befunde || [])
  .find((b) => b.pruefung === "kosten_ohne_zuordnung").text;

describe("S048-1 · le montant des couts sans Baustelle garde ses centimes", () => {
  it("① 149 ct s'ecrivent « 1,49 € », pas « 1,00 € »", () => {
    expect(texte([{ id: "k1", betragCt: 149, baustelle: "" }])).toContain("1,49 €");
    expect(texte([{ id: "k1", betragCt: 149, baustelle: "" }])).not.toContain("1,00 €");
  });

  it("② et une somme a centimes aussi", () => {
    const t = texte([
      { id: "k1", betragCt: 25049, baustelle: "" },
      { id: "k2", betragCt: 149, baustelle: "" },
    ]);
    expect(t).toContain("2 Kostenposition(en) ohne Baustelle");
    expect(t).toContain("251,98 €");
  });

  it("③ l'euro rond reste l'euro rond", () => {
    expect(texte([{ id: "k1", betragCt: 100000, baustelle: "" }])).toContain("1.000,00 €");
  });

  it("④ CE QUI NE CHANGE PAS : tout attribue reste un vert", () => {
    const b = (diagnose({ kosten: [{ id: "k1", betragCt: 149, baustelle: "P-1" }] }).befunde || [])
      .find((x) => x.pruefung === "kosten_ohne_zuordnung");
    expect(b.schwere).toBe("hinweis");
    expect(b.text).toBe("alle Kosten zugeordnet");
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
