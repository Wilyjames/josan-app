// ============================================================
//  08.11 · MA-DESIGN-2c (A 18:21Z) — Stunden au bureau sous 5 % contre dk-stunden.png (porte : 5,15 % brut).
//  Sur l'image : « 31:55 » fait 31 px image de haut (22 dans l'app) et les tuiles du haut ont le libellé et la ligne de
//  détail de la taille de l'image (l'app gardait au bureau le libellé réduit pour 390). Les deux colonnes ensemble : la
//  porte recale par bandes de toute la largeur.
//   ① stil.js : règles sous « .maapp:has(.mx-side) » (bureau) et « .mx-q-stunden » (Stunden) ; Stunden porte mx-q-stunden ;
//   ② sonde ma-stunden-bureau (protocole de la porte : 1285 × 1374/1285, horloge UHR.Stunden.bureau) : < 5 %, chiffre
//      61 de haut, tuiles 123, rien de rogné ;
//   ③ mutants : règle du chiffre retirée → rouge ; relevé du mutant (dessin d'avant) ≥ 5 %.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const STUNDEN = readFileSync(new URL("../stunden/Stunden.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const ZAHL = ".maapp:has(.mx-side) .mx-q-stunden .mx-hero.mx-sh2 h2{font-size:calc(var(--mx-fs-5xl) * 1.4)}";
const TITEL = ".maapp:has(.mx-side) .mx-q-stunden .mx-kpi.mx-kpi.mx-kpi small{font-size:var(--mx-fs-xs)}";
const DETAIL = ".maapp:has(.mx-side) .mx-q-stunden .mx-kpi span{font-size:var(--mx-fs-sm);line-height:1.35}";
const ok = (css) => [ZAHL, TITEL, DETAIL].every((r) => css.includes(r));

describe("MA-DESIGN-2c · Stunden au bureau sous 5 %", () => {
  it("① règles bornées au bureau et à Stunden", () => {
    expect(ok(MQ2_CSS)).toBe(true);
    expect(STUNDEN).toContain('<div className="mx-page mx-q-stunden">');
  });
  it("② sonde au protocole de la porte : < 5 %", () => {
    const j = json("ma-stunden-bureau.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0); expect(j.pct).toBeLessThan(5);
    expect(j.protokoll).toEqual({ w: 1285, dpr: 1374 / 1285, h: 1048, uhr: "2026-11-09T06:30:00Z" });
    expect(j.masse).toEqual({ zahl: 61, kacheln: [123, 123, 123], rogne: false });
  });
  it("③ mutants → rouge", () => {
    expect(ok(MQ2_CSS.replace(ZAHL, ""))).toBe(false);
    expect(ok(MQ2_CSS.replace(TITEL, ""))).toBe(false);
    const mu = json("ma-stunden-bureau-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.pct).toBeGreaterThanOrEqual(5); expect(mu.masse.zahl).toBe(44);
  });
});
