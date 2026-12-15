// ============================================================
//  PLANSPIEL 1215 — concept:planspiel_1215 dans Chromium (scène browser/planspiel.jsx, feuille de l'app).
//   ① AUS : « Mein Zwilling » d'hier, aucun onglet, aucun style .ps1215 posé, aucune variable de la ville ;
//   ② AN : onglet « Planspiel » → la ville démarre (PL_BEREIT), le profil vient de la connexion (« Du bist … »), aucun
//      « Ich bin », aucune erreur de console ; retour à « Mein Zwilling » puis de nouveau « Planspiel » : la même ville ;
//   ③ 390 et 1440, clair et sombre : aucun défilement horizontal de la page, aucun texte « undefined / NaN ».
//  RELEVES=<dossier> : écrit les captures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/planspiel1215/__tests__/browser/planspiel.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async ({ an = false, p = "einsatzleiter", breite = 1440, dark = false }) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(e.message)); page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?p=${p}${an ? "&an=1" : ""}${dark ? "&dark=1" : ""}`, { timeout: 120000 });
  await page.waitForSelector('[data-anker="mein-zwilling"]', { timeout: 90000 });
  return { page, fehler };
};
const planspiel = async (page) => { await page.click('[data-geste="planspiel-reiter-planspiel"]'); await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 90000 }); await page.waitForTimeout(600); };

describe("Planspiel 1215 · Chromium", () => {
  it("① AUS : Mein Zwilling d'hier, rien d'autre", async () => {
    const { page, fehler } = await oeffnen({});
    expect(await page.locator('[data-anker="planspiel-1215.tor"]').count()).toBe(0);
    expect(await page.locator("#ps1215-stil").count()).toBe(0);
    expect(await page.evaluate(() => [window.PL, window.PL_DATEI, window.PL_BEREIT].every((x) => x === undefined))).toBe(true);
    expect(fehler).toEqual([]);
    await page.close();
  }, 300000);

  it("② AN : la ville démarre, profil de la connexion, sans « Ich bin », sans erreur ; aller-retour", async () => {
    for (const p of ["einsatzleiter", "chefin", "kraftstoff"]) {
      const { page, fehler } = await oeffnen({ an: true, p });
      expect(await page.locator('[data-anker="planspiel-1215.tor"]').count()).toBe(1);
      await planspiel(page);
      const du = await page.locator(".ps1215 .pl-du").innerText();
      expect(du).toContain(await page.evaluate((x) => window.PL.pname(x), p));
      expect(await page.locator(".ps1215 .pl-wk.ich").count()).toBe(0);
      expect(await page.locator(".ps1215 .pl-in-app").count()).toBe(1);
      expect(await page.evaluate(() => window.PL_SEITE.stand().ich)).toBe(p);
      await page.click('[data-geste="planspiel-reiter-zwilling"]');
      await page.waitForSelector('[data-anker="mein-zwilling"]');
      expect(await page.locator(".ps1215").count()).toBe(0);
      await page.click('[data-geste="planspiel-reiter-planspiel"]');
      await page.waitForSelector(".ps1215 .pl-in-app");
      expect(await page.locator(".ps1215 .pl-in-app").count()).toBe(1);
      expect(fehler).toEqual([]);
      await page.close();
    }
  }, 600000);

  it("③ 390 / 1440, clair / sombre : ni défilement horizontal ni texte cassé ; captures", async () => {
    const aus = process.env.RELEVES || null;
    if (aus) fs.mkdirSync(aus, { recursive: true });
    for (const breite of [390, 1440]) for (const dark of [false, true]) {
      const { page, fehler } = await oeffnen({ an: true, breite, dark });
      await planspiel(page);
      const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, t: document.body.innerText }));
      expect(m.sw).toBeLessThanOrEqual(m.cw);
      expect(m.t).not.toMatch(/undefined|NaN|\[object/);
      expect(fehler).toEqual([]);
      if (aus) {
        await page.screenshot({ path: path.join(aus, `planspiel-${breite}-${dark ? "dunkel" : "hell"}.png`) });
        await page.evaluate(() => window.PL.blatt.oeffnen("prof.einsatzleiter", "was")); await page.waitForTimeout(500);
        await page.screenshot({ path: path.join(aus, `planspiel-${breite}-${dark ? "dunkel" : "hell"}-blatt.png`) });
      }
      await page.close();
    }
  }, 600000);
});
