// ============================================================
//  REVUE pflichten (11.11.2026) — faute 046-5 du parcours 046
//  (branche a/parcours-046-1111, banc ③ de dokumente-schirm-browser), repris
//  ici sans « .rouge » : le VRAI écran « Dokumente & Befähigungen » de la
//  Verwaltung, magasin en mémoire (setDemo), aucun réseau hors 127.0.0.1.
//  Données INVENTÉES.
//
//  « teilweise gedeckt » QUAND RIEN N'EST COUVERT : Bert Beispiel n'a aucune
//  pièce ; son unique obligation (un type Pflicht) est « Nachweis fehlt ». La
//  pastille du haut disait « teilweise gedeckt » : 0 sur 1 n'est pas une
//  couverture partielle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/mod-pflichten-1111/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 180000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

describe("046-5 · Pflichten und Deckung : la pastille du haut", () => {
  it("keine einzige Pflicht gedeckt : die Plakette sagt nicht « teilweise gedeckt », sondern « Nachweis fehlt »", async () => {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
    const fehler = [];
    page.on("pageerror", (e) => fehler.push(String(e)));
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); return r.abort(); });
    await page.goto(basis + SEITE);
    await page.waitForSelector('[data-anker="verwaltung-radare-dokumente"]', { timeout: 120000 });
    await page.locator("text=UNTERLAGENKASTEN").first().scrollIntoViewIfNeeded();
    await page.locator("tr", { hasText: "Bert Beispiel" }).first().click();
    const kopf = page.locator('[data-anker="pflichten.kopf"]');
    await expect.poll(() => kopf.count(), { timeout: 20000 }).toBe(1);
    const zeilen = await page.locator('[data-anker^="pflichten.zeile-"]').allInnerTexts();
    expect(zeilen.length, "au moins une obligation est lue").toBeGreaterThan(0);
    expect(zeilen.filter((z) => /\bgedeckt\b/.test(z) && !/nicht gedeckt|teilweise/.test(z)).length, "aucune ligne couverte").toBe(0);
    const text = await kopf.innerText();
    expect(text, "0 sur " + zeilen.length + " couvertes n'est pas « teilweise »").not.toContain("teilweise gedeckt");
    expect(text).toContain("Nachweis fehlt");
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);
});
