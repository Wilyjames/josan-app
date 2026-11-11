// ============================================================
//  11.11.2026 · REV-AUDIT 3 — UN GESTE DE LA MAPPE ATTENDAIT LA RELECTURE DE
//  TOUT LE PLAN.
//
//  `tun` (AuditMappe.jsx) attendait, après CHAQUE geste (un maillon posé à la
//  main, la Gleissicherung, retirer/rétablir), la relecture complète des
//  sources : toutes les semaines du plan + six magasins (8,5 s mesurées par
//  AUD-D15-009 avant la lecture parallèle, encore des secondes ensuite). Aucun
//  de ces gestes ne change une de ces sources ; pendant tout ce temps `busy`
//  gelait tous les sélecteurs. Les sources se relisent toujours (R3.4 Q3),
//  mais l'écran rend la main dès que la Mappe est relue.
//  Scène : browser/buehne-langsam.html (le plan met 3 s à répondre).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/audit/__tests__/browser/buehne-langsam.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("REV-AUDIT 3 · un maillon posé à la main rend la main sans attendre le plan", () => {
  it("le sélecteur se rouvre avant la fin de la relecture du plan, et le plan est quand même relu", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(basis + SEITE);
    const wahl = '[data-anker="auditmappe.glied"][data-glied="psa"] button[data-anker="auditmappe.glied.setzen"]';
    await page.waitForSelector(wahl, { timeout: 90000 });
    await page.waitForFunction(() => window.__planLesungen >= 1);
    await page.waitForTimeout(3500);   // la première lecture est finie
    const vorher = await page.evaluate(() => window.__planLesungen);
    await page.click(wahl);
    await page.click('[data-anker="auditmappe.glied.setzen.blatt"] [role="option"][data-wert="fehlt"]');
    const t0 = Date.now();
    await page.waitForFunction(() => /3/.test((document.querySelector('[data-anker="auditmappe.version"]') || {}).textContent || ""));
    await page.waitForFunction((sel) => { const s = document.querySelector(sel); return s && !s.disabled; }, wahl, { timeout: 10000 });
    expect(Date.now() - t0, "le geste rend la main avant les 3 s du plan").toBeLessThan(2500);
    await page.waitForFunction((n) => window.__planLesungen > n, vorher, { timeout: 10000 });
    await page.close();
  }, 120000);
});
