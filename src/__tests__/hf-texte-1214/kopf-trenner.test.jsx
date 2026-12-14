// ============================================================
//  HOTFIX 14.12 — clé hotfix:texte_1214 : l'en-tête « Digitaler Zwilling · | Leitsatz » (TagesberichteTeam l. 479).
//  Le Leitsatz porte déjà son trait de séparation (tb-leitsatz) : le « · » devant faisait deux séparateurs de suite.
//  AUS : le balisage d'aujourd'hui, octet pour octet (« · » compris). AN : une espace, plus de « · » orphelin.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../modules/gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: () => {} }));
vi.mock("../../modules/dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null }) }));
vi.mock("../../modules/tagesbericht/hooks.js", () => ({
  useTeam: () => ({ team: null, laedt: false, fehler: null }),
  useBericht: () => ({ bericht: null, laedt: true, fehler: null }),
}));
vi.mock("../../modules/tagesbericht/components/TeamCockpit.jsx", () => ({ default: () => null }));

const BASIS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };

describe("en-tête du Zwilling : le séparateur", () => {
  let setzen;
  afterEach(() => setzen && setzen(null));
  it("AUS : « · » devant le Leitsatz, comme aujourd'hui ; AN : plus de « · »", async () => {
    const { default: TagesberichteTeam } = await import("../../modules/tagesbericht/components/TagesberichteTeam.jsx");
    ({ schalterLeserSetzen: setzen } = await import("../../lib/schalterKarte.js"));
    const rendu = () => renderToStaticMarkup(createElement(TagesberichteTeam, { heute: "2026-11-20", start: "ablauf" }));
    setzen(() => BASIS);
    const aus = rendu();
    expect(aus).toMatch(/<\/strong> · <span class="tb-leitsatz">/);
    setzen(() => ({ ...BASIS, "hotfix:texte_1214": "aus" }));
    expect(rendu()).toBe(aus);
    setzen(() => ({ ...BASIS, "hotfix:texte_1214": "an" }));
    const an = rendu();
    expect(an).toMatch(/<\/strong> <span class="tb-leitsatz">/);
    expect(an).not.toMatch(/<\/strong> · <span class="tb-leitsatz">/);
    expect(an.replace("</strong> <span", "</strong> · <span")).toBe(aus);   // rien d'autre ne bouge
  });
});
