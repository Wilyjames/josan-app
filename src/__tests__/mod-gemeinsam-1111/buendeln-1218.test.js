// ============================================================
//  LOT 3c (V2-RECETTE 18.12) — le harnais d'assemblage des bancs Chromium (_chromium.js `buendeln`) :
//   ① la chaîne de src/lib/storage.js (morceau que rolldown 1.1.5 laisse à part malgré codeSplitting:false) s'assemble
//     en UN script, et la scène tourne dans Chromium sans erreur ;
//   ② une scène sans morceau à part suit le chemin d'avant : script iife direct, aucun greffon ;
//   ③ un assemblage impossible n'est JAMAIS un skip : le script rendu lève l'erreur dans la page, le banc qui s'en sert
//     échoue (contre-épreuve).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromiumOeffnen, buendeln } from "./_chromium.js";

let c;
beforeAll(async () => { c = await chromiumOeffnen(); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("harnais buendeln (rolldown 1.1.5)", () => {
  it("① chaîne storage.js (V2TerrainMa → bestaetigung → storage) : un seul script, la scène se monte", async () => {
    const skript = await buendeln(`
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { V2TerrainMa } from "src/modules/v2/ansicht/terrain/V2TerrainMa.jsx";
window.__ok = () => { createRoot(document.getElementById("wurzel")).render(h("p", { id: "da" }, typeof V2TerrainMa)); return true; };
`);
    expect(skript).not.toMatch(/Assemblage impossible/);
    expect(skript).not.toMatch(/\bimport\(\s*["'][^"']*(durchfuehrung\/kontrolle|data\/broadcast|stammdatenRueckleser)/);
    expect(c.browser, c.grund).toBeTruthy();
    const page = await c.seite(skript);
    expect(await page.evaluate(() => window.__ok())).toBe(true);
    await page.locator("#da").waitFor();
    expect(await page.locator("#da").innerText()).toBe("function");
    expect(page.fehler.filter((t) => !/^Failed to resolve module specifier /.test(t))).toEqual([]);
    await page.context().close();
  }, 180000);

  it("② scène simple : aucun repli, aucun import() réécrit", async () => {
    const skript = await buendeln(`const laden = () => import("src/modules/v2/kern/index.js"); window.__l = laden; window.__x = 1;`);
    expect(skript).not.toMatch(/__dynStatisch/);
    expect(skript).not.toMatch(/Assemblage impossible/);
  }, 120000);

  it("③ contre-épreuve : un import introuvable → le script lève l'erreur dans la page, le banc échoue (jamais skipped)", async () => {
    const fehler = console.error; const log = []; console.error = (...a) => log.push(a.join(" "));
    let skript;
    try { skript = await buendeln(`import { gibtEsNicht } from "src/modules/v2/kern/gibt-es-nicht.js"; window.__y = gibtEsNicht;`); } finally { console.error = fehler; }
    expect(skript).toMatch(/^window\.__buendelFehler = /);
    expect(log.join("\n")).toMatch(/\[buendeln\] Assemblage impossible/);
    const page = await c.seite(skript);
    expect(await page.evaluate(() => window.__buendelFehler)).toMatch(/gibt-es-nicht/);
    expect(page.fehler.join(" ")).toMatch(/\[buendeln\] Assemblage impossible/);
    await page.context().close();
  }, 120000);
});
