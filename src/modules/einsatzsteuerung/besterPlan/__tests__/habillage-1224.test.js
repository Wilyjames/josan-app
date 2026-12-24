// « Des écrans premium seulement » (Chef, 24.12., 15:45) : la carte du meilleur plan garde ses gestes, un seul bouton plein, la liste avant « Übernehmen ».
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
const s = readFileSync(new URL("../BesterPlanVorSenden.jsx", import.meta.url), "utf8"), css = s.slice(s.indexOf("const CSS = `"), s.indexOf("`;", s.indexOf("const CSS = `")));
describe("Bester Plan, Karte", () => {
  it("die drei Gesten stehen je einmal da, nur « Übernehmen » ist voll", () => {
    for (const g of ["ansehen", "uebernehmen", "so-senden"]) expect(s.split(`data-geste="bester-plan-${g}"`).length).toBe(2);
    expect(s.split('className="btn-prim"').length).toBe(2); expect(s).not.toContain('className="linkbtn"');
  });
  it("offen: erst die Schritte, dann die Knöpfe", () => { const l = s.slice(s.indexOf("{auf && <div")); expect(l.indexOf("sicht.schritte.map")).toBeLessThan(l.indexOf("{tun}")); expect(s).toContain("{auf ? null : tun}"); });
  it("am Telefon 44 px, nur Farben des Hauses", () => { expect(css).toMatch(/max-width:620px[\s\S]*min-height:44px/); expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i); });
});
