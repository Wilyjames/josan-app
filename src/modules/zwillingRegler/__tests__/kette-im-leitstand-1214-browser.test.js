// ============================================================
//  AUTO-RES (14.12.2026) · concept:kette_im_leitstand_1214 — dans Chromium (scène browser/kette-im-leitstand.jsx).
//   ① AUS : maillons 5, 7 et le perdant ouverts, aucun des trois blocs ;
//   ② AN : chaque maillon ouvert → « Stand der Messung » (n° 194 / 361) ; maillon 7 → l'observateur LV ; maillon 5 → les faits LN ; maillon 4 → chantiers + « Schichten und LV-Position »
//      lue (pas « Projekte werden gelesen … ») ; un clic sur un autre chantier change la carte ;
//   ③ 390 et 1440, clair et sombre : aucun défilement horizontal, aucun texte « undefined / NaN ».
//  RELEVES=<dossier> : écrit les captures (commit de relevés à part).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/zwillingRegler/__tests__/browser/kette-im-leitstand.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ an = false, offen, breite = 1440, dark = false }) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?offen=${offen}${an ? "&an=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="zwilling.leitstand.detail"]', { timeout: 90000 });
  if (an && offen === 4) await page.waitForSelector('.q3-slv-kopf', { timeout: 30000 });
  return page;
};
const ANKER = { 7: "zwilling.stundenkette.lv_beobachter", 5: "zwilling.stundenkette.lnfakten", 4: "zwilling.q3.schicht-lv" };

describe("Kette im Leitstand · Chromium", () => {
  it("① AUS : aucun bloc dans les maillons ouverts", async () => {
    for (const offen of [7, 5, 4]) {
      const page = await oeffnen({ offen });
      expect(await page.locator('[data-anker="zwilling.leitstand.kette_im_leitstand"]').count()).toBe(0);
      expect(await page.locator(`[data-anker="${ANKER[offen]}"]`).count()).toBe(0);
      expect(await page.locator('[data-anker="zwilling.regelkreis.frische"]').count()).toBe(0);
      await page.close();
    }
  }, 300000);

  it("② AN : les trois blocs, dans leur maillon ; un autre chantier change la carte", async () => {
    for (const offen of [7, 5, 4]) {
      const page = await oeffnen({ an: true, offen });
      expect(await page.locator(`[data-anker="zwilling.leitstand.detail"] ~ [data-anker="zwilling.leitstand.kette_im_leitstand"] [data-anker="${ANKER[offen]}"]`).count()).toBe(1);
      expect(await page.locator('[data-anker="zwilling.leitstand.kette_im_leitstand"] [data-anker="zwilling.regelkreis.frische"]').count()).toBe(1);
      if (offen === 4) {
        const knoepfe = page.locator('[data-geste="kette-baustelle"]');
        expect(await knoepfe.count()).toBeGreaterThan(1);
        expect(await page.locator(".q3-slv-leer").count()).toBe(0);
        const vor = await page.locator(".q3-slv").innerText();
        await knoepfe.nth(1).click();
        await page.waitForFunction((v) => document.querySelector(".q3-slv") && document.querySelector(".q3-slv").innerText !== v, vor, { timeout: 10000 });
        expect(await knoepfe.nth(1).getAttribute("aria-pressed")).toBe("true");
      }
      await page.close();
    }
  }, 300000);

  it("③ 390 / 1440, clair / sombre : ni défilement horizontal ni texte cassé ; captures", async () => {
    const aus = process.env.RELEVES || null;
    if (aus) fs.mkdirSync(aus, { recursive: true });
    for (const breite of [390, 1440]) for (const dark of [false, true]) for (const offen of [7, 5, 4]) {
      const page = await oeffnen({ an: true, offen, breite, dark });
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, t: document.body.innerText }));
      expect(m.sw).toBeLessThanOrEqual(m.cw);
      expect(m.t).not.toMatch(/undefined|NaN|\[object/);
      if (aus) {
        const el = page.locator('[data-anker="zwilling.leitstand.kette_im_leitstand"]');
        const li = el.locator("xpath=..");
        await li.screenshot({ path: path.join(aus, `kette-im-leitstand-g${offen}-${breite}-${dark ? "dunkel" : "hell"}.png`) });
      }
      await page.close();
    }
  }, 600000);
});
