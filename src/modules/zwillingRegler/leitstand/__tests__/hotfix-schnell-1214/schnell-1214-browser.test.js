// ============================================================
//  HOTFIX hotfix:leitstand_schnell_1214 — chrono dans Chromium (scène browser/szene.jsx, welt à l'échelle de la prod).
//  AUS puis AN : le même écran (même longueur de HTML) ; le re-rendu de l'hôte (même liste de cas, nouveau tableau) est
//  plus rapide sous la clé. CHRONO=<fichier> : écrit les chiffres (jamais commités).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../../../..");
const SEITE = "/src/modules/zwillingRegler/leitstand/__tests__/hotfix-schnell-1214/browser/szene.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port; browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });
const messen = async (an) => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}${an ? "?an=1" : ""}`, { timeout: 120000 });
  await page.waitForFunction(() => typeof window.__chrono === "function", null, { timeout: 90000 });
  const x = await page.evaluate(() => window.__chrono());
  await page.close(); return x;
};
describe("Leitstand · chrono AUS / AN", () => {
  it("même écran ; re-rendu de l'hôte plus rapide sous la clé", async () => {
    await messen(false);   // chauffe (Vite)
    const aus = await messen(false); const an = await messen(true);
    if (process.env.CHRONO) fs.writeFileSync(process.env.CHRONO, JSON.stringify({ aus, an }));
    expect(an.html).toBe(aus.html);
    expect(aus.html).toBeGreaterThan(2000);
    expect(an.neu).toBeLessThan(aus.neu);
  }, 300000);
});
