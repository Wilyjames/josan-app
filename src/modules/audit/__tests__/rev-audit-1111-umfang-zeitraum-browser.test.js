// ============================================================
//  11.11.2026 · REV-AUDIT 2 — UNE PÉRIODE À L'ENVERS FIXAIT UN UMFANG VIDE.
//
//  « Von 30.11 · Bis 01.11 » : `umfangWaehlen` écarte alors TOUS les chantiers
//  datés, et « Umfang festlegen » enregistrait une Mappe à zéro Baustelle, sans
//  un mot (le Stichtag devenait le 01.11). Le bouton se ferme et DIT pourquoi.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/audit/__tests__/browser/buehne.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen() {
  const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE);
  await page.waitForSelector('[data-anker="auditmappe.gleis.hinzufuegen"]', { timeout: 90000 });
  return page;
}
const text = (page, sel) => page.evaluate((s) => (document.querySelector(s) || {}).textContent || "", sel);

describe("REV-AUDIT 2 · « Umfang festlegen » refuse une période inversée", () => {
  it("Von après Bis : bouton fermé avec son motif, et rien n'est écrit ; remis dans l'ordre, il s'ouvre", async () => {
    const page = await oeffnen();
    const von = '[data-anker="auditmappe.umfang"] .amp-feld:nth-of-type(1) input[type="date"]';
    const bis = '[data-anker="auditmappe.umfang"] .amp-feld:nth-of-type(2) input[type="date"]';
    const knopf = '[data-anker="auditmappe.ziehen"]';
    const vorher = await text(page, '[data-anker="auditmappe.version"]');
    await page.fill(von, "2026-11-30");
    await page.fill(bis, "2026-11-01");
    expect(await page.$eval(knopf, (b) => b.disabled)).toBe(true);
    expect(await page.$eval(knopf, (b) => b.title)).toContain("Von");
    await page.click(knopf, { force: true });
    await page.waitForTimeout(300);
    expect(await text(page, '[data-anker="auditmappe.version"]')).toBe(vorher);
    await page.fill(bis, "2026-12-01");
    expect(await page.$eval(knopf, (b) => b.disabled)).toBe(false);
    await page.close();
  }, 120000);
});
