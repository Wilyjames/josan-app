// ============================================================
//  04.12.2026 · M10-B3 — UN DOUBLE CLIC SUR « Zahlungseingang speichern » ENREGISTRAIT DEUX ENCAISSEMENTS.
//  NachtragZahlung.jsx n'avait ni verrou ni sperre ; nachtragZahlung ajoute toujours une ligne (deux acomptes égaux restent
//  légitimes : le dépôt ne dédoublonne pas, c'est le GESTE qui est un seul). Chromium, réseau bloqué hors 127.0.0.1, dépôt
//  simulé lent (600 ms). ROUGE sur ecb654f141 (2 appels), VERT après (1 appel ; un 2e encaissement voulu reste possible).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser-b3/zahlung-doppelklick.html";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async () => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (e) => { page.__fehler = (page.__fehler || []).concat(e.message); });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE, { timeout: 120000 });
  await page.click("[data-anker='projekte.nachtrag-zahlung-oeffnen']");
  await page.fill("[data-anker='projekte.nachtrag-zahlung-betrag']", "400");
  return page;
};

describe("B3 · « Zahlungseingang speichern » : un geste = un encaissement", () => {
  it("double clic (réseau lent) → UN appel — avant : deux encaissements de 400 €", async () => {
    const page = await oeffnen();
    await page.dblclick("[data-anker='projekte.nachtrag-zahlung-speichern']");
    await page.waitForTimeout(1500);
    const rufe = await page.evaluate(() => window.__rufe);
    expect(page.__fehler || []).toEqual([]);
    expect(rufe.map((r) => r.betrag)).toEqual(["400"]);
    await page.close();
  }, 180000);
  it("deux encaissements VOULUS (deux gestes séparés) restent possibles", async () => {
    const page = await oeffnen();
    await page.click("[data-anker='projekte.nachtrag-zahlung-speichern']");
    await page.waitForTimeout(1500);
    await page.click("[data-anker='projekte.nachtrag-zahlung-oeffnen']");
    await page.fill("[data-anker='projekte.nachtrag-zahlung-betrag']", "400");
    await page.click("[data-anker='projekte.nachtrag-zahlung-speichern']");
    await page.waitForTimeout(1500);
    expect((await page.evaluate(() => window.__rufe)).length).toBe(2);
    await page.close();
  }, 180000);
});
