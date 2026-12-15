// ============================================================
//  AUTO-RES (15.12.2026) · hotfix:kette_kopf_1215 — dans Chromium (scène browser/kette-kopf.jsx), en Inter.
//   ① AUS : la colonne d'aujourd'hui (.zls-kette-karte), rien de la chaîne en tête ;
//   ② AN, 1440 et 1920 : les 7 maillons sur UNE ligne, au-dessus des quatre tuiles ; 390 : une colonne ;
//   ③ AN : un clic ouvre le détail d'aujourd'hui en pleine largeur SOUS la chaîne ; un second clic le referme ;
//   ④ 390 / 1440 / 1920, clair / sombre : aucun défilement horizontal, aucun texte cassé.
//  RELEVES=<dossier> : écrit les captures (commit de relevés à part).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/zwillingRegler/__tests__/browser/kette-kopf.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ an = false, breite = 1440, dark = false, offen = null }) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 1000 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?v=premium${an ? "&an=1" : ""}${dark ? "&dark=1" : ""}${offen ? `&offen=${offen}` : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="zwilling.leitstand.kette"]', { timeout: 90000 });
  await page.evaluate(() => document.fonts.ready);
  return page;
};
const kopfe = (page) => page.$$eval(".zkk-glied", (b) => b.map((x) => Math.round(x.getBoundingClientRect().top)));

describe("Kette der Stunde en tête · Chromium", () => {
  it("① AUS : la colonne d'aujourd'hui", async () => {
    const page = await oeffnen({});
    expect(await page.locator(".zkk").count()).toBe(0);
    expect(await page.locator(".zls-kette-karte .zls-glied").count()).toBe(7);
    await page.close();
  }, 300000);

  it("② AN : une ligne à 1440 et 1920, une colonne à 390, au-dessus des tuiles, en Inter", async () => {
    for (const breite of [1440, 1920]) {
      const page = await oeffnen({ an: true, breite });
      const t = await kopfe(page);
      expect(t).toHaveLength(7);
      expect(new Set(t).size, `${breite} : une seule ligne`).toBe(1);
      const kette = await page.locator(".zkk").boundingBox(), kacheln = await page.locator(".zls-kacheln").boundingBox();
      expect(kette.y + kette.height).toBeLessThanOrEqual(kacheln.y);
      expect(await page.locator(".zls-kette-karte").count()).toBe(0);
      expect(await page.$eval(".zkk-ist", (e) => getComputedStyle(e).fontFamily)).toMatch(/Inter/);
      await page.close();
    }
    const page = await oeffnen({ an: true, breite: 390 });
    const t = await kopfe(page);
    for (let i = 1; i < t.length; i++) expect(t[i]).toBeGreaterThan(t[i - 1]);
    await page.close();
  }, 300000);

  it("③ AN : le détail d'aujourd'hui en pleine largeur sous la chaîne ; second clic : fermé", async () => {
    const page = await oeffnen({ an: true, breite: 1440 });
    const knopf = page.locator('.zkk-glied[data-glied="bestaetigt"]');
    await knopf.click();
    await page.waitForSelector('.zkk-detail [data-anker="zwilling.leitstand.detail"]', { timeout: 10000 });
    const d = await page.locator(".zkk-detail").boundingBox(), ol = await page.locator(".zkk-kette").boundingBox();
    expect(d.y).toBeGreaterThanOrEqual(ol.y + ol.height);
    expect(d.width).toBeGreaterThan(ol.width * 0.95);
    expect(await knopf.getAttribute("aria-expanded")).toBe("true");
    await knopf.click();
    expect(await page.locator(".zkk-detail").count()).toBe(0);
    await page.close();
  }, 300000);

  it("④ 390 / 1440 / 1920, clair / sombre : ni défilement horizontal ni texte cassé ; captures", async () => {
    const aus = process.env.RELEVES || null;
    if (aus) fs.mkdirSync(aus, { recursive: true });
    const faelle = [];
    for (const breite of [390, 1440, 1920]) for (const dark of [false, true]) faelle.push({ breite, dark, an: true }, { breite, dark, an: true, offen: 3 });
    faelle.push({ breite: 1440, dark: false, an: false });
    for (const f of faelle) {
      const page = await oeffnen(f);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, t: document.body.innerText }));
      expect(m.sw, JSON.stringify(f)).toBeLessThanOrEqual(m.cw);
      expect(m.t).not.toMatch(/undefined|NaN|\[object/);
      if (aus) await page.screenshot({ path: path.join(aus, `kette-kopf-${f.an ? "an" : "aus"}${f.offen ? `-offen${f.offen}` : ""}-${f.breite}-${f.dark ? "dunkel" : "hell"}.png`), fullPage: true });
      await page.close();
    }
  }, 600000);
});
