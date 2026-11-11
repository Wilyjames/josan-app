// REV-LN 1111 · D4 (reste de l'audit ln, renvoyé par Correctifs G3) — avec UN élément, le Kopf
// disait « 1 Baustellen ohne LN bearbeiten » / « 1 Schichten ohne LN ». Attendu : le singulier.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LnKopf from "../../modules/ln/components/LnKopf.jsx";

const h = (p) => renderToStaticMarkup(<LnKopf wocheTag="KW46" {...p} />);

describe("D4 · LnKopf au singulier", () => {
  it("1 Schicht, 1 Baustelle, 1 Rückgabe", () => {
    const a = h({ bilanz: { ohneLn: 1, gesamt: 3, komplett: 2 }, boxBilanz: { ohneLn: 1 } });
    expect(a).toContain("1 Schicht ohne LN");
    expect(a).toContain("1 Baustelle ohne LN bearbeiten");
    expect(a).not.toMatch(/1 (Schichten|Baustellen) /);
    expect(h({ bilanz: { ohneLn: 0, gesamt: 1, komplett: 1 }, zuPruefen: 1 })).toContain("1 Rückgabe zu prüfen");
  });
  it("témoin : le pluriel reste au pluriel", () => {
    const a = h({ bilanz: { ohneLn: 3, gesamt: 5, komplett: 2 }, boxBilanz: { ohneLn: 2 }, zuPruefen: 0 });
    expect(a).toContain("3 Schichten ohne LN");
    expect(a).toContain("2 Baustellen ohne LN bearbeiten");
  });
});
