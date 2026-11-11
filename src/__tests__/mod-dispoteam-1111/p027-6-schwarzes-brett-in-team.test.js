// ============================================================
//  11.11.2026 · P027-6 — die Zeile « Schwarzes Brett » öffnet die Aushänge IN Team.
//
//  Seit 7e4be64d68 (09.11) führte die Zeile auf « Anfragen » : kein Schirm zeigte mehr einen Aushang.
//  Entscheidung (Parcours 027, Delegation vom 10.11) : Leser und Rechte kommen von App (brettProps,
//  App.jsx:6139 — Los C) ; Team rechnet KEIN Recht selbst aus. Dieser Banc spielt den echten
//  Team-Schirm (TeamChat → KommTeam) im Browser, Demo-Magazin, KEIN Netz :
//   ① MIT brettProps : ein Tipp auf die Zeile zeigt den ganzen Text des Aushangs, im Team, mit « Zurück » ;
//   ② OHNE brettProps (bevor Los C liefert) : die Zeile öffnet die Aushänge EBENFALLS in Team (rev dispoteam P067-1 : Team baut den
//      Leser nach der Regel von App.jsx:13765 — vorher führte go("msgs") auf « Anfragen », die GF erreichte keinen Aushang) ; nichts bricht.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/mod-dispoteam-1111/browser/bank.html";
let server, browser, basis;
const fremd = [];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(brett, telefon) {
  const page = await browser.newPage(telefon ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
  const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?brett=" + brett);
  await page.waitForSelector("[data-anker='team.zeile.brett']", { timeout: 90000 });
  return { page, fehler };
}

describe("P027-6 · Schwarzes Brett in Team", () => {
  for (const telefon of [true, false]) {
    it("① mit brettProps (" + (telefon ? "Telefon" : "Büro") + ") : die Zeile zeigt den ganzen Aushang im Team ; « Zurück » führt zur Liste", async () => {
      const { page, fehler } = await oeffnen(1, telefon);
      expect(await page.locator("[data-anker='team.zeile.brett']").innerText()).toContain("Betriebsversammlung");
      await page.locator("[data-anker='team.zeile.brett']").click();
      await page.waitForSelector("[data-anker='team.brett']", { timeout: 20000 });
      await page.waitForFunction(() => /Um 15:00 Uhr findet unsere Betriebsversammlung in Halle 1 statt\./.test(document.querySelector("[data-anker='team.brett']").innerText), null, { timeout: 20000 });
      expect(await page.evaluate(() => window.__bank.go), "kein Sprung auf einen anderen Schirm").toEqual([]);
      expect(await page.locator("textarea#text").count(), "kein Chat-Eingabefeld auf dem Brett").toBe(0);
      const sichtbar = await page.evaluate(() => { const r = document.querySelector("[data-anker='team.brett']").getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.left < window.innerWidth; });
      expect(sichtbar, "das Brett steht im Bild").toBe(true);
      if (telefon) {   // im Büro stehen Liste und Brett nebeneinander : kein « Zurück »
        await page.locator("[data-anker='team.brett.kopf'] button[aria-label=Zurück]").click();
        await warten(600);
        expect(await page.locator("[data-anker='team.brett']").count()).toBe(0);
      }
      expect(await page.locator("[data-anker='team.zeile.brett']").count()).toBe(1);
      expect(fehler).toEqual([]);
      await page.close();
    }, 180000);
  }
  it("② ohne brettProps : die Zeile öffnet die Aushänge in Team (rev P067-1), ohne go(\"msgs\"), nichts bricht", async () => {
    const { page, fehler } = await oeffnen(0, true);
    await page.locator("[data-anker='team.zeile.brett']").click();
    await warten(800);
    expect(await page.evaluate(() => window.__bank.go)).toEqual([]);
    expect(await page.locator("[data-anker='team.brett']").count()).toBe(1);
    expect(fehler).toEqual([]);
    await page.close();
  }, 180000);
  it("keine Anfrage außerhalb von 127.0.0.1", () => { expect(fremd).toEqual([]); });
});
