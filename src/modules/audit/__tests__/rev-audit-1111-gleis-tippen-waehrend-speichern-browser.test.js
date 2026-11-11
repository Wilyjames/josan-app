// ============================================================
//  11.11.2026 · REV-AUDIT 4 — CE QU'ON TAPAIT PENDANT L'ENVOI ÉTAIT PERDU.
//
//  MOD-AUDIT 6 : après un enregistrement réussi, le formulaire de la
//  Gleissicherung reprend le magasin. Mais un nom corrigé PENDANT l'envoi
//  (le bouton est gelé, pas les champs) était remplacé par la valeur envoyée,
//  sans un mot. Maintenant : la frappe tardive reste, et aucune fausse alerte
//  « inzwischen anders gespeichert » ne s'affiche pour son propre envoi.
//  Scène : browser/buehne-langsam.html (gleisSetzen met 1,5 s).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/audit/__tests__/browser/buehne-langsam.html";
const NAME = '[data-anker="auditmappe.gleis.person"] input[placeholder="Name"]';
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("REV-AUDIT 4 · la frappe pendant « Speichern » reste", () => {
  it("nom corrigé pendant l'envoi : il reste dans le champ, sans alerte", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 740 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await page.goto(basis + SEITE);
    await page.waitForSelector('[data-anker="auditmappe.gleis.hinzufuegen"]', { timeout: 90000 });
    await page.click('[data-anker="auditmappe.gleis.hinzufuegen"]');
    await page.fill(NAME, "Theo Mustr");
    await page.click('[data-anker="auditmappe.gleis.speichern"]');
    await page.waitForTimeout(300);
    await page.fill(NAME, "Theo Muster");   // corrigé pendant l'envoi
    await page.waitForFunction(() => /3/.test((document.querySelector('[data-anker="auditmappe.version"]') || {}).textContent || ""), null, { timeout: 15000 });
    await page.waitForTimeout(600);
    expect(await page.$eval(NAME, (i) => i.value)).toBe("Theo Muster");
    expect(await page.$('[data-anker="auditmappe.gleis.fremd"]')).toBeNull();
    await page.close();
  }, 120000);
});
