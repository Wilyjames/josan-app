// ============================================================
//  11.11.2026 · LOT E — « bearbeitet gerade » IM BROWSER (Chromium, Vite lokal).
//  Die Bühne browser/bearbeitet-bank.jsx : der echte Hinweis, der echte Speicher,
//  erfundene Daten, KEIN Netz außer localhost (jede andere Anfrage wird
//  abgebrochen und gezählt). Jede Seite ist ein Klient.
//   ① Büro 1440 und Telefon 390 : Anna öffnet die Fiche → Ben sieht den Satz
//      (role=status, sichtbar, ohne waagerechtes Scrollen), nur auf dieser Fiche ;
//      Bens Feld bleibt beschreibbar — der Hinweis sperrt nichts.
//   ② Anna schließt das Formular → weg ; Anna schließt den Tab → weg.
//   ③ Annas Tab friert ein → nach 60 s ist der Hinweis bei Ben weg (nicht nach 55).
//   ④ Eine Mitarbeiter-Sitzung (nicht im Kanal) sieht nichts und sendet nichts.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/dispoteam/__tests__/browser/bearbeitet-bank.html";
const HINWEIS = '[data-anker="bearbeitet-gerade"]';
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(ctx, param, breite = 1440, hoehe = 900, uhr = false) {
  const page = await ctx.newPage();
  await page.setViewportSize({ width: breite, height: hoehe });
  if (uhr) await page.clock.install();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-testid="karte"]', { timeout: 90000 });
  return page;
}
const ANNA = "konto=k-anna&name=Anna%20Adler", BEN = "konto=k-ben&name=Ben%20Bauer";

describe("Lot E · « bearbeitet gerade » im Browser", () => {
  for (const [wo, breite, hoehe] of [["Büro 1440", 1440, 900], ["Telefon 390", 390, 844]]) {
    it("① + ② " + wo + " : erscheint bei Ben, sperrt nichts, geht mit dem Formular und mit dem Tab", async () => {
      const ctx = await browser.newContext();
      const ben = await seite(ctx, BEN, breite, hoehe);
      const anna = await seite(ctx, ANNA, breite, hoehe);
      expect(await ben.locator(HINWEIS).count()).toBe(0);
      await anna.click('[data-testid="bearbeiten"]');
      const h = ben.locator('[data-testid="karte"] ' + HINWEIS);
      await h.waitFor({ state: "visible", timeout: 5000 });
      expect((await h.innerText()).trim()).toBe("✎ Anna bearbeitet gerade");
      expect(await h.getAttribute("role")).toBe("status");
      expect(await ben.locator('[data-testid="andere"] ' + HINWEIS).count()).toBe(0);      // nur DIESE Fiche
      expect(await anna.locator(HINWEIS).count()).toBe(0);                                  // Anna sieht sich nicht
      // sichtbar im Fenster, nichts läuft waagerecht über
      const kasten = await h.boundingBox();
      expect(kasten.x).toBeGreaterThanOrEqual(0);
      expect(kasten.x + kasten.width).toBeLessThanOrEqual(breite);
      expect(await ben.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      // Ben bearbeitet trotzdem : das Feld nimmt die Eingabe, und Anna sieht jetzt Ben.
      await ben.click('[data-testid="bearbeiten"]');
      await ben.fill('[data-testid="feld"]', "GG-JS 999");
      expect(await ben.inputValue('[data-testid="feld"]')).toBe("GG-JS 999");
      expect(await ben.locator('[data-testid="feld"]').isEnabled()).toBe(true);
      await ben.locator('[data-testid="formular"] ' + HINWEIS).waitFor({ state: "visible", timeout: 5000 });
      await anna.locator('[data-testid="formular"] ' + HINWEIS).waitFor({ state: "visible", timeout: 5000 });
      expect((await anna.locator(HINWEIS).innerText()).trim()).toBe("✎ Ben bearbeitet gerade");
      // ② Anna schließt das Formular
      await anna.click('[data-testid="schliessen"]');
      await ben.locator(HINWEIS).waitFor({ state: "detached", timeout: 5000 });
      // … öffnet es wieder und schließt den Tab
      await anna.click('[data-testid="bearbeiten"]');
      await ben.locator(HINWEIS).waitFor({ state: "visible", timeout: 5000 });
      await anna.close({ runBeforeUnload: false });
      await ben.locator(HINWEIS).waitFor({ state: "detached", timeout: 5000 });
      await ctx.close();
    }, 120000);
  }

  it("③ eingefrorener Tab : nach 55 s noch da, nach 61 s weg", async () => {
    const ctx = await browser.newContext();
    const ben = await seite(ctx, BEN, 1440, 900, true);
    const anna = await seite(ctx, ANNA);
    await anna.click('[data-testid="bearbeiten"]');
    await ben.locator(HINWEIS).waitFor({ state: "visible", timeout: 5000 });
    await anna.evaluate(() => { window.__bank.eingefroren = true; });
    await ben.clock.fastForward(55000);
    expect(await ben.locator(HINWEIS).count()).toBe(1);
    await ben.clock.fastForward(6000);
    await ben.locator(HINWEIS).waitFor({ state: "detached", timeout: 5000 });
    await ctx.close();
  }, 120000);

  it("④ eine Mitarbeiter-Sitzung sieht nichts und sendet nichts", async () => {
    const ctx = await browser.newContext();
    const ben = await seite(ctx, BEN);
    const ma = await seite(ctx, "konto=k-ma&name=Mila%20Maurer&rolle=ma", 390, 844);
    const anna = await seite(ctx, ANNA);
    await anna.click('[data-testid="bearbeiten"]');
    await ben.locator(HINWEIS).waitFor({ state: "visible", timeout: 5000 });
    expect(await ma.locator(HINWEIS).count()).toBe(0);
    await ma.click('[data-testid="bearbeiten"]');                      // der Mitarbeiter « bearbeitet » : niemand erfährt es
    await ma.waitForTimeout(300);
    expect(await ma.evaluate(() => window.__bank.gesendet)).toBe(0);
    expect((await ben.locator(HINWEIS).innerText()).trim()).toBe("✎ Anna bearbeitet gerade");
    await ctx.close();
  }, 120000);

  it("kein Netz außer localhost", () => { expect(fremd).toEqual([]); });
});
