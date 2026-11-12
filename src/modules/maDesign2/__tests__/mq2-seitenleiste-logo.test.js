// ============================================================
//  08.11 · MA-DESIGN-2c — décision de le propriétaire (18:07Z) « je garde josan cockpit » : le logo au trait blanc et or reste,
//  COMPACT, dans la zone de « J JOSAN » de l'image (écart décidé T-LOGO) ; la liste du menu commence où dk-*.png la met.
//   ① coque ET générateur : marge haute 11, en-tête sans marge basse d'avant (24), JOSAN 14 ; MaNav : trait de 96 de large ;
//   ② sonde ma-seitenleiste-logo (1285 × 1374/1285, clair et sombre) : centre de Heute à 101 ± 2 px image, pas 44–48 px
//      image (cible 44 CSS gardée), logo entier au-dessus de la liste, libellé non rogné ;
//   ③ mutant : l'ancien logo (168 de large, marges d'avant) → Heute à ~172 : rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const GEN = readFileSync(new URL("../../../../scripts/maquette/palette-zu-modul.cjs", import.meta.url), "utf8");
const NAV = readFileSync(new URL("../../maTabbar/MaNav.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const REGELN = [".maapp .mx-side{padding-top:calc(var(--sp-3) - var(--sp-1) / 4)}", ".maapp .mx-brand{padding:0 var(--sp-2) var(--sp-1);letter-spacing:0}",
  ".maapp .mx-brand .linien-schrift b{color:var(--mx-auf-nacht);font-weight:var(--mx-fw-stark);font-size:var(--mx-fs-14);"];
const LOGO = '<LinienLogo farbe="weissgold" breite={96} mitSchrift style={{ gap: 4 }} />';
const ok = (css, nav) => REGELN.every((r) => css.includes(r)) && nav.includes(LOGO);

describe("MA-DESIGN-2c · logo compact « JOSAN COCKPIT » (T-LOGO)", () => {
  it("① coque, générateur et MaNav", () => {
    expect(ok(MA_APP_CSS, NAV)).toBe(true);
    expect(REGELN.every((r) => GEN.includes(r))).toBe(true);
  });
  it("② sonde : Heute à 101 ± 2 px image, pas 44–48, logo au-dessus de la liste", () => {
    const j = json("ma-seitenleiste-logo.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    for (const t of ["hell", "dunkel"]) {
      expect(Math.abs(j.themen[t].heute - 101)).toBeLessThanOrEqual(2);
      expect(j.themen[t].pas).toBeGreaterThanOrEqual(44); expect(j.themen[t].pas).toBeLessThanOrEqual(48);
      expect(j.themen[t].logo.bottom).toBeLessThanOrEqual(j.themen[t].heuteTop);
    }
  });
  it("③ mutants → rouge", () => {
    expect(ok(MA_APP_CSS, NAV.replace(LOGO, LOGO.replace("{96}", "{168}")))).toBe(false);
    expect(ok(MA_APP_CSS.replace(REGELN[0], ""), NAV)).toBe(false);
    const mu = json("ma-seitenleiste-logo-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.rot).toBeGreaterThan(0);
    expect(mu.themen.hell.fehler.map((f) => f.art)).toContain("heute");
  });
});
