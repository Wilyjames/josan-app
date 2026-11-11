// ============================================================
//  11.11.2026 · REVUE papierkorb — das Verhalten der Ansicht nach der Revue,
//  im Browser (echte Ansicht, Chromium, Vite, erfundene Zeilen). Rot vor :
//   R1 die Bestätigungsbox von « Endgültig löschen » wirft : die Zeile blieb
//      für immer gesperrt (beide Knöpfe grau) und die Absage lief ungefangen ;
//   R2 « Ältere Einträge laden » : während der tieferen Lesung verschwand der
//      Hinweis samt Knopf (es sah aus, als sei nichts mehr da) ;
//   R3 ein wiederhergestelltes Projekt / ein LN erschien in seiner Liste erst
//      beim nächsten Balayage : nur die Ausgangsdokumente wurden neu gelesen.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/rev-papierkorb-1111/browser/bank.html";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(param) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-testid="papierkorb-zeile"]', { timeout: 90000 });
  return page;
}
const zeile = (page, id) => page.locator(`[data-testid="papierkorb-zeile"][data-id="${id}"]`);

describe("R1 die Bestätigungsbox wirft", () => {
  it("die Zeile wird wieder frei, nichts läuft ungefangen, nichts wird gelöscht", async () => {
    const page = await oeffnen("n=3&fragefehler=1");
    await zeile(page, "e-0").locator('[data-testid="papierkorb-endgueltig"]').click();
    await page.waitForFunction(() => window.__bank.fragen === 1);
    await page.waitForTimeout(150);
    expect(await zeile(page, "e-0").locator('[data-testid="papierkorb-endgueltig"]').isDisabled(), "Löschen-Knopf frei").toBe(false);
    expect(await zeile(page, "e-0").locator('[data-testid="papierkorb-wiederherstellen"]').isDisabled(), "Wiederherstellen-Knopf frei").toBe(false);
    expect(await page.evaluate(() => window.__bank.fehler)).toEqual([]);
    expect(await page.locator('[data-testid="papierkorb-zeile"]').count()).toBe(3);
    await zeile(page, "e-0").locator('[data-testid="papierkorb-endgueltig"]').click();
    await page.waitForFunction(() => window.__bank.fragen === 2);   // ein zweiter Versuch fragt wieder
    await page.close();
  }, 120000);
});

describe("R2 Ältere Einträge laden", () => {
  it("während der tieferen Lesung bleibt der Hinweis, sein Knopf ist grau ; danach weiter da, solange mehr liegt", async () => {
    const page = await oeffnen("n=450&leselangsam=800");
    await page.click('[data-testid="papierkorb-aeltere"]');
    await page.waitForTimeout(200);
    expect(await page.locator('[data-testid="papierkorb-mehr"]').count(), "Hinweis während des Ladens").toBe(1);
    expect(await page.locator('[data-testid="papierkorb-aeltere"]').isDisabled(), "Knopf grau während des Ladens").toBe(true);
    await page.waitForFunction(() => document.querySelectorAll('[data-testid="papierkorb-zeile"]').length === 400, null, { timeout: 5000 });
    expect(await page.locator('[data-testid="papierkorb-aeltere"]').isDisabled()).toBe(false);
    await page.close();
  }, 120000);
});

describe("R3 die Liste des Domänen liest neu", () => {
  it("Projekt wiederhergestellt → die Projekte-Liste liest neu, LN nicht ; LN wiederhergestellt → LN liest neu", async () => {
    const page = await oeffnen("n=3");
    await page.waitForFunction(() => window.__bank.fremd.projekte === 1 && window.__bank.fremd.ln === 1);
    await zeile(page, "e-0").locator('[data-testid="papierkorb-wiederherstellen"]').click();   // e-0 : projekte
    await page.waitForFunction(() => window.__bank.fremd.projekte === 2, null, { timeout: 5000 });
    expect(await page.evaluate(() => window.__bank.fremd.ln)).toBe(1);
    await zeile(page, "e-1").locator('[data-testid="papierkorb-wiederherstellen"]').click();   // e-1 : ln
    await page.waitForFunction(() => window.__bank.fremd.ln === 2, null, { timeout: 5000 });
    await page.close();
  }, 120000);
});

describe("PK-8 Telefon 360 px : der Papierkorb passt in die Breite", () => {
  it("keine Zeile ist breiter als ihr Rahmen, kein seitliches Rollen ; jede Angabe trägt ihr Etikett ; die Knöpfe sind ≥ 36 px hoch", async () => {
    const page = await browser.newPage({ viewport: { width: 360, height: 780 } });
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return (u.hostname === "127.0.0.1" || u.protocol === "data:") ? r.continue() : r.abort(); });
    await page.goto(basis + SEITE + "?n=4");
    await page.waitForSelector('[data-testid="papierkorb-zeile"]', { timeout: 90000 });
    const m = await page.evaluate(() => {
      const r = document.querySelector(".pk-rahmen"), t = r.querySelector("table");
      const knoepfe = [...document.querySelectorAll('[data-testid="papierkorb-zeile"] button')].map((b) => b.getBoundingClientRect());
      return { rahmen: r.clientWidth, rahmenScroll: r.scrollWidth, tabelle: Math.round(t.getBoundingClientRect().width),
        seite: document.documentElement.scrollWidth,
        knopfHoehe: Math.min(...knoepfe.map((k) => k.height)), knopfRechts: Math.max(...knoepfe.map((k) => k.right)),
        etikett: getComputedStyle(document.querySelector('[data-testid="papierkorb-zeile"] td[data-lbl="Was"]'), "::before").content,
        titel: document.querySelector('[data-testid="papierkorb-domaene"]').getBoundingClientRect().height };
    });
    expect(m.tabelle, "Tabelle ≤ Rahmen").toBeLessThanOrEqual(m.rahmen + 1);
    expect(m.rahmenScroll, "kein seitliches Rollen im Rahmen").toBeLessThanOrEqual(m.rahmen + 1);
    expect(m.seite, "keine Seitenbreite über 360").toBeLessThanOrEqual(360);
    expect(m.knopfRechts, "Knöpfe im Bild").toBeLessThanOrEqual(360);
    expect(m.knopfHoehe, "Knöpfe greifbar").toBeGreaterThanOrEqual(36);
    expect(m.etikett, "Etikett « Was » (tbl-karten)").toMatch(/Was/);
    expect(m.titel, "die Domäne steht als Kartentitel").toBeGreaterThan(0);
    await page.close();
  }, 120000);
  it("Desktop 1280 px : die Tabelle bleibt eine Tabelle (Kopfzeile sichtbar)", async () => {
    const page = await oeffnen("n=4");
    expect(await page.locator(".pk-tbl thead").isVisible()).toBe(true);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".pk-tbl tbody tr")).display)).toBe("table-row");
    await page.close();
  }, 120000);
});
