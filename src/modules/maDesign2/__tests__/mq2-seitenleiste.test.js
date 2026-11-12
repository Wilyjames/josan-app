// ============================================================
//  08.11 · MA-DESIGN-2c (A 16:37Z) — la barre latérale de la coque à la taille de dk-plan.png :
//   ① la coque ET son générateur portent le libellé 14 (--mx-fs-14) et le pas sans écart (gap 0) ; la cible 44 reste ;
//   ② sonde navigateur (scripts/css-mobil/ma-seitenleiste.mjs, 1285, clair/sombre) : 0 — rangées ≥ 44, libellé 14,
//      pas ≤ 44, aucun libellé rogné ;
//   ④ en haut, le logo au trait blanc et or et « JOSAN COCKPIT » (le propriétaire 08.11), jamais la pastille « J » ;
//   ③ mutants : règle retirée → rouge ; relevé du mutant (gap 2, libellé 16) rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import MaNav from "../../maTabbar/MaNav.jsx";

const GEN = readFileSync(new URL("../../../../scripts/maquette/palette-zu-modul.cjs", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const GAP = ".maapp .mx-side nav{gap:0}"; const FS = ".maapp .mx-side nav button{font-size:var(--mx-fs-14)}";
const ZIEL = ".maapp .mx-side nav button{min-height:var(--mx-ziel)}";
const MARKE = (html) => /<div class="mx-brand"><span class="linien-logo[\s\S]*?<stop[^>]*stop-color="#F3E3B8"[\s\S]*?<b>JOSAN<\/b><i>COCKPIT<\/i>/.test(html) && !html.includes("<i>J</i>");
const LOGO_I = ".maapp .mx-brand .linien-schrift i{width:auto;height:auto;display:inline;background:none;border-radius:0;color:var(--ma-gold-hell);";
const ok = (css) => css.includes(GAP) && css.includes(FS) && css.includes(ZIEL) && css.indexOf(GAP) > css.indexOf(".maapp .mx-side nav{display:flex");

describe("MA-DESIGN-2c · barre latérale à la taille de dk-plan.png", () => {
  it("① coque et générateur : libellé 14, pas sans écart, cible 44 gardée", () => {
    expect(ok(MA_APP_CSS)).toBe(true);
    expect(GEN.includes(GAP) && GEN.includes(FS)).toBe(true);
  });
  it("② sonde navigateur clair/sombre : 0", () => {
    const j = json("ma-seitenleiste.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const t of ["hell", "dunkel"]) {
      expect(j.themen[t].zeilen.length).toBeGreaterThanOrEqual(6);
      for (const z of j.themen[t].zeilen) { expect(z.h).toBeGreaterThanOrEqual(44); expect(z.fs).toBe(14); }
    }
  });
  it("③ mutants → rouge", () => {
    expect(ok(MA_APP_CSS.replace(GAP, ""))).toBe(false);
    expect(ok(MA_APP_CSS.replace(FS, ""))).toBe(false);
    const mu = json("ma-seitenleiste-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.themen.hell.fehler.map((f) => f.art)).toEqual(expect.arrayContaining(["schrift", "pas"]));
  });
  it("④ logo blanc et or « JOSAN COCKPIT » ; COCKPIT sans la pastille or de l'ancien « J » ; mutants rouges", () => {
    const html = renderToStaticMarkup(createElement(MaNav, { tab: "plan", breit: true, name: "MA-13" }));
    expect(MARKE(html)).toBe(true);
    expect(MA_APP_CSS.includes(LOGO_I) && GEN.includes(LOGO_I)).toBe(true);
    expect(MARKE(html.replace(/<span class="linien-logo[\s\S]*?<\/span><\/span>/, "<i>J</i>JOSAN"))).toBe(false);
    expect(MA_APP_CSS.replace(LOGO_I, "").includes(LOGO_I)).toBe(false);
  });
});
