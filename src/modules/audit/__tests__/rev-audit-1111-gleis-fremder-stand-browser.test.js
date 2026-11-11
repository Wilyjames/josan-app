// ============================================================
//  11.11.2026 · REV-AUDIT 1 — APRÈS UN REFUS, LE SECOND « SPEICHERN »
//  ÉCRASAIT EN SILENCE CE QU'UN COLLÈGUE AVAIT ENREGISTRÉ.
//
//  MOD-AUDIT 6 garde la saisie de l'auditeur quand la porte refuse
//  (« inzwischen geändert »). Juste. Mais l'écran relit la Mappe (nouvelle
//  version) et ne MONTRE PAS ce que le collègue a posé : un second clic sur
//  « Speichern » passe sur la version fraîche et efface la saisie du collègue,
//  que personne n'a lue — le défaut n°428 de la maison, rejoué dans un écran.
//  Maintenant : tant que la saisie diverge d'un stand enregistré entre-temps,
//  l'écran DIT ce stand, et offre de le reprendre. L'écraser reste possible,
//  mais en connaissance de cause.
//  Scène : la même que MOD-AUDIT 6 (browser/buehne.html, mode démo, sans réseau).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/audit/__tests__/browser/buehne.html";
const NAME = '[data-anker="auditmappe.gleis.person"] input[placeholder="Name"]';
const FREMD = '[data-anker="auditmappe.gleis.fremd"]';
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
const namen = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].map((i) => i.value), NAME);
const text = (page, sel) => page.evaluate((s) => (document.querySelector(s) || {}).textContent || "", sel);

describe("REV-AUDIT 1 · la Gleissicherung ne recouvre pas en silence le stand d'un collègue", () => {
  it("refus : la saisie reste ET le stand du collègue se lit ; « übernehmen » le reprend", async () => {
    const page = await oeffnen();
    expect(await page.$(FREMD), "rien à signaler avant tout geste").toBeNull();
    await page.click('[data-anker="auditmappe.gleis.hinzufuegen"]');
    await page.fill(NAME, "Theo Muster");
    await page.evaluate(() => window.__bank.kollege("Fremde Eingabe"));
    await page.click('[data-anker="auditmappe.gleis.speichern"]');
    await page.waitForSelector('[data-anker="auditmappe.meldung"]');
    await page.waitForSelector(FREMD, { timeout: 5000 });
    expect(await namen(page)).toEqual(["Theo Muster"]);
    expect(await text(page, FREMD)).toContain("Fremde Eingabe");
    await page.click('[data-anker="auditmappe.gleis.uebernehmen"]');
    await page.waitForFunction((sel) => !document.querySelector(sel), FREMD);
    expect(await namen(page)).toEqual(["Fremde Eingabe"]);
    expect(await page.evaluate(() => window.__bank.gespeichert())).toEqual(["Fremde Eingabe"]);
    await page.close();
  }, 120000);

  it("le collègue enregistre PENDANT la saisie : l'écran le dit, sans toucher au champ", async () => {
    const page = await oeffnen();
    await page.click('[data-anker="auditmappe.gleis.hinzufuegen"]');
    await page.fill(NAME, "Theo Muster");
    await page.evaluate(async () => { await window.__bank.kollege("Gerda Muster"); await window.__bank.neuLesen(); });
    await page.waitForSelector(FREMD, { timeout: 5000 });
    expect(await text(page, FREMD)).toContain("Gerda Muster");
    expect(await namen(page)).toEqual(["Theo Muster"]);
    await page.close();
  }, 120000);

  it("son propre enregistrement réussi ne lève aucune alerte", async () => {
    const page = await oeffnen();
    await page.click('[data-anker="auditmappe.gleis.hinzufuegen"]');
    await page.fill(NAME, "Theo Muster");
    await page.click('[data-anker="auditmappe.gleis.speichern"]');
    await page.waitForFunction(() => /3/.test((document.querySelector('[data-anker="auditmappe.version"]') || {}).textContent || ""));
    await page.waitForTimeout(300);
    expect(await page.$(FREMD)).toBeNull();
    expect(await namen(page)).toEqual(["Theo Muster"]);
    await page.close();
  }, 120000);
});
