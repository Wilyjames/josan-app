// ============================================================
//  12.11.2026 · M3.chef-css (jeton styles.js prêté par A, 06:00Z) — c-stat-08 VERT.
//  Rejoue le banc .rouge de M1.c-stat (src/modules/statistik/__tests__/c-stat-08-pouce-au-bureau.rouge.mjs) :
//  la vraie feuille `css` de styles.js dans Chromium, à 390 et à 1440 px ; toute commande ≥ 44 px de haut.
//  Rouge sur la prod @8ccb1e3112 (4 commandes à 35 px à 1440), vert une fois styles.js:138 remplacée.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
describe("c-stat-08 · la loi du pouce au bureau (Wortlaut 185)", () => {
  it("toutes les commandes du banc .rouge font ≥ 44 px à 390 et à 1440 px (avant : 4 à 35 px à 1440)", () => {
    const r = spawnSync(process.execPath, [path.join(WURZEL, "src/modules/statistik/__tests__/c-stat-08-pouce-au-bureau.rouge.mjs")], { cwd: WURZEL, encoding: "utf8", timeout: 120000 });
    expect(r.stdout).toContain("VERT");
    expect(r.status).toBe(0);
  }, 150000);
  it("la règle ne touche pas les cellules d'un tableau de saisie dense (exemption 185)", async () => {
    const { css } = await import("../../styles.js");
    expect(css).toContain(":is(button,[role=button],.btn,.btn-ghost,.btn-dark,.btn-prim,.linkbtn,.iconbtn,.off-btn):not(td *){min-height:44px;box-sizing:border-box}");
  });
});
