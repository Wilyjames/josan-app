// HOTFIX CSS 23.11 · ui:geraet_rechte_raster_1123 — la liste des permissions de l'appareil en grille alignée.
// ROUGE sur 007d46ec30 (rasterAn absent, aucune classe), VERT avec le correctif. AUS = le rendu d'aujourd'hui.
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";

async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const M = await import("../GeraeteBerechtigungen.jsx");
  return M;
}
afterEach(() => { vi.resetModules(); });

describe("ui:geraet_rechte_raster_1123", () => {
  it("la clé : === \"an\" seulement", async () => {
    const M = await lade({ "geraet:berechtigungen": "an", "ui:geraet_rechte_raster_1123": "an" });
    expect(M.GERAET_RASTER_SCHALTER).toBe("ui:geraet_rechte_raster_1123");
    expect(M.rasterAn({ "ui:geraet_rechte_raster_1123": "an" })).toBe(true);
    for (const v of ["aus", "", "AN", "ein", true, undefined]) expect(M.rasterAn({ "ui:geraet_rechte_raster_1123": v })).toBe(false);
    expect(M.rasterAn(null)).toBe(false);
  });
  it("AUS : la liste d'aujourd'hui (classe lnp-liste seule)", async () => {
    const M = await lade({ "geraet:berechtigungen": "an" });
    const html = r(h(M.default, {}));
    expect(html).toContain('<ul class="lnp-liste">');
    expect(html).not.toContain("geraet-raster");
  });
  it("AN : la grille alignée est posée", async () => {
    const M = await lade({ "geraet:berechtigungen": "an", "ui:geraet_rechte_raster_1123": "an" });
    const html = r(h(M.default, {}));
    expect(html).toContain('<ul class="lnp-liste geraet-raster">');
    expect((html.match(/data-anker="geraet.berechtigung"/g) || []).length).toBe(4);
  });
  it("la feuille : colonnes partagées (subgrid), centrées, bouton pleine largeur à 390 px", () => {
    const css = readFileSync(new URL("../geraeteBerechtigungen.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.geraet-raster>\.lnp-akt\{[^}]*grid-template-columns:subgrid/);
    expect(css).toMatch(/\.geraet-raster>\.lnp-akt\{[^}]*align-items:center/);
    const mobil = css.slice(css.indexOf("@media(max-width:390px)")); expect(mobil).toMatch(/\.geraet-raster>\.lnp-akt>button\{[^}]*width:100%/);
  });
});
