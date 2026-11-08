// ============================================================
//  08.11 · MA-DESIGN-2c (A 17:41Z) — le Plan au bureau sous 5 % contre dk-plan.png (porte FIX-TEAM : 7,43 %).
//  Mesuré sur dk-plan.png : colonnes 547 / 421 CSS (1,3 : 1, la coque partagée donne 1,25 : 1) ; Ablehnen / Noch
//  unsicher / Bestätigen en grille 1 : 1 : 1,35 (la rangée flexible de 2b, faite pour 390, s'étirait au bureau) ; colonne
//  détail à 14 de marge (elle héritait des 22 latéraux des feuilles du bureau) ; PSA plus serré ; « Route » (un lien)
//  au bleu du navigateur → l'encre du bouton.
//   ① stil.js : les règles, toutes sous « .maapp:has(.mx-side) » (le bureau seulement) et « .mx-q-plan » (le Plan
//      seulement : .mx-page est partagée) ; le Plan porte mx-q-plan ;
//   ② sonde ma-plan-bureau (protocole de la porte : 1285 × 1374/1285, horloge du Plan) : < 5 %, colonnes 548 / 421,
//      Route à l'encre ;
//   ③ mutants : règle des colonnes retirée → rouge ; relevé du mutant (dessin d'avant) ≥ 5 %.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const SPALTEN = ".maapp:has(.mx-side) .mx-page.mx-q-plan{grid-template-columns:minmax(0,1.3fr) minmax(0,1fr)}";
const AKTIONEN = ".maapp:has(.mx-side) .mx-q-plan .mx-sc-a{display:grid;grid-template-columns:1fr 1fr 1.35fr;";
const DETAIL = ".maapp:has(.mx-side) .mx-q-plan .mx-card>.mx-sd-in{padding:";
const ROUTE = ".maapp a.mx-mini{color:var(--tinte);text-decoration:none}";
const ok = (css) => [SPALTEN, AKTIONEN, DETAIL, ROUTE].every((r) => css.includes(r));

describe("MA-DESIGN-2c · Plan au bureau sous 5 %", () => {
  it("① règles bornées au bureau et au Plan ; le Plan porte mx-q-plan", () => {
    expect(ok(MQ2_CSS)).toBe(true);
    expect(PLAN).toContain('<div className="mx-page mx-q-plan">');
    // rien de nouveau n'atteint .mx-page des autres écrans
    expect(MQ2_CSS).not.toMatch(/\.maapp(?::has\(\.mx-side\))? \.mx-page\{/);
  });
  it("② sonde au protocole de la porte : < 5 %", () => {
    const j = json("ma-plan-bureau.json");
    expect(j.mutant).toBe(false); expect(j.rot).toBe(0);
    expect(j.pct).toBeLessThan(5);
    expect(j.protokoll).toEqual({ w: 1285, dpr: 1374 / 1285, h: 1753, uhr: "2026-11-09T06:30:00Z" });
    expect(j.spalten).toEqual([548, 421]);
    expect(j.route).not.toBe("rgb(0, 0, 238)");
  });
  it("③ mutants → rouge", () => {
    expect(ok(MQ2_CSS.replace(SPALTEN, ""))).toBe(false);
    expect(ok(MQ2_CSS.replace(ROUTE, ""))).toBe(false);
    const mu = json("ma-plan-bureau-mutant.json");
    expect(mu.mutant).toBe(true); expect(mu.pct).toBeGreaterThanOrEqual(5); expect(mu.rot).toBe(1);
  });
});
