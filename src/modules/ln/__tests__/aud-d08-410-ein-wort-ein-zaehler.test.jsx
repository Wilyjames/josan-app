// ============================================================
//  04.11.2026 · AUD-D08-410 (Business-Audit) — « zu prüfen » 4 / 1 / 2 et
//  « komplett » 0/10 / 0/37 sur le même écran : trois ensembles sous un mot.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnKopf from "../components/LnKopf.jsx";

describe("AUD-D08-410 · chaque nombre dit ce qu'il compte", () => {
  it("le Kopf parle de « Rückgaben zu prüfen » et de « Tage komplett », jamais d'un « zu prüfen » nu", () => {
    const html = renderToStaticMarkup(createElement(LnKopf, { wocheTag: "KW 45", bilanz: { gesamt: 10, komplett: 0, ohneLn: 5, zuPruefen: 1 }, boxBilanz: { gesamt: 37, komplett: 0 }, zuPruefen: 2 }));
    expect(html).toContain("2 Rückgaben zu prüfen");
    expect(html).toContain("0/10 Tage komplett");
    expect(html).toContain("2 Rückgaben prüfen");
    expect(html).not.toMatch(/\d+ zu prüfen/);
  });
});
