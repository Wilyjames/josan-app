// MOD-MAB3 6 · der Text-Knopf « Kraftstoff » am Fuß der Konto-Feuille (.mx-nk-h) maß 63 × 16 px (Playwright, 360 und 320 px) :
// die unsichtbare Zielfläche --mx-ziel (44) galt nur für denselben Knopf in .mx-lead (Seite Tank). Dieselbe Regel für beide.
// Gemessen nach der Korrektur : 63 × 44. Dieser Banc hält die Regel fest (ohne Browser : die Quelle der Feuille de style).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import TankBlattKonto from "../../modules/maB3/TankBlattKonto.jsx";
import { renderToStaticMarkup } from "react-dom/server";

const css = readFileSync(fileURLToPath(new URL("../../modules/maB3/ma-b3.css", import.meta.url)), "utf8");
const regelFuer = (sel) => css.split("\n").filter((z) => z.split("{")[0].split(",").map((x) => x.trim()).includes(sel)).map((z) => z.slice(z.indexOf("{")));

describe("Konto-Feuille : Zielfläche des Text-Knopfs", () => {
  it("der Knopf steht in .mx-nk-h (dort greift die Regel)", () => {
    expect(renderToStaticMarkup(TankBlattKonto({ saldo: 0 }))).toMatch(/<p class="mx-nk-h">[^<]*<b role="button" tabindex="0">Kraftstoff<\/b>/);
  });
  it("gleiche Zielfläche wie in .mx-lead : ::after mit max(100%, --mx-ziel) in beiden Richtungen", () => {
    const lead = regelFuer(".maapp .mx-lead b[role=button]::after"), nk = regelFuer(".maapp .mx-nk-h b[role=button]::after");
    expect(nk.length).toBe(1);
    expect(nk).toEqual(lead);
    expect(nk[0]).toContain("width:max(100%,var(--mx-ziel))");
    expect(nk[0]).toContain("height:max(100%,var(--mx-ziel))");
    expect(regelFuer(".maapp .mx-nk-h b[role=button]")[0]).toContain("position:relative");
  });
});
