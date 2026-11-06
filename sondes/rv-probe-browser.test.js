// ============================================================
//  06.11.2026 · DISPO-TEAM TEIL 4 — DER BROWSER-BANC (Chromium, Vite).
//  Das echte Fenster (browser/bank.jsx), erfundene Daten, KEIN Netz außer
//  localhost (jede andere Anfrage wird abgebrochen und gezählt).
//  ① Last : 1000 Nachrichten, 40 Profile — eine Taste malt den Faden NICHT neu,
//     und jeder Commit je Taste bleibt unter 16 ms.
//  ② « ↓ neue Nachrichten », Zitat → Original, Reaktionsleiste beim Überfahren,
//     Emoji-Suche, « schreibt… », Status-Wähler.
//  DT_FOTOS=1 : die Aufnahmen 1440 / 390 nach docs/AUTOPILOT/VT2609/LAUF-4/dispoteam-alle/.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/dispoteam/__tests__/browser/rvprobe.html";
const FOTOS = path.join(WURZEL, "docs/AUTOPILOT/VT2609/LAUF-4/dispoteam-alle");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  const a = server.httpServer.address();
  basis = "http://127.0.0.1:" + a.port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function oeffnen(param, breite = 1440, hoehe = 900) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + SEITE + "?" + param);
  await page.waitForSelector('[data-anker="dispoteam.fenster"]', { timeout: 90000 });
  return page;
}
const out = {};
describe("RV probes", () => {
  it("P1 présence : un tic de présence repeint-il le fil entier ?", async () => {
    const page = await oeffnen("szene=haken&n=1000&p=40");
    await page.waitForSelector(".dt-ta");
    await page.evaluate(() => { window.__bank.faden = 0; window.__bank.commits = []; });
    // un AUTRE collègue (Clara) passe aktiv -> abwesend : nouveau stapel, Ben inchangé
    for (let i = 0; i < 5; i++) {
      await page.evaluate((i) => { const p = window.__bank.praesenz; window.__bank.praes({ ...p, personen: p.personen.map((x) => x.kontoId === "k-1" ? { ...x, zustand: i % 2 ? "aktiv" : "abwesend" } : { ...x }) }); }, i);
      await page.waitForTimeout(150);
    }
    out.p1 = await page.evaluate(() => ({ faden: window.__bank.faden, commits: window.__bank.commits.map((x) => Math.round(x * 10) / 10) }));
    console.log("P1", JSON.stringify(out.p1));
    await page.close();
  }, 180000);

  it("P2 onglet caché : bleu sans lecture ?", async () => {
    const page = await oeffnen("szene=haken&n=0");
    await page.waitForSelector(".dt-ta");
    await page.evaluate(() => { Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" }); Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await page.evaluate(() => window.__bank.neu({ id: "versteckt1", from: "ben.bauer@example.test", fromId: "k-0", to: ["ida@example.test"], toIds: ["k-ida"], text: "Bist du da?", ts: new Date().toISOString(), readBy: ["k-0"] }));
    await page.waitForTimeout(1500);
    out.p2 = await page.evaluate(async () => { const l = await window.__bank.sGet(window.__bank.KEY, []); const m = l.find((x) => x.id === "versteckt1"); return { readBy: m && m.readBy, gelesenAm: m && m.gelesenAm, zugestellt: m && m.zugestellt, aktiv: window.__bank.aktiv }; });
    console.log("P2", JSON.stringify(out.p2));
    await page.close();
  }, 120000);

  it("P3 schreibt : broadcasts par frappe", async () => {
    const page = await oeffnen("szene=haken&n=0");
    await page.waitForSelector(".dt-ta");
    await page.click(".dt-ta");
    await page.evaluate(() => { window.__bank.gesendet = []; window.__bank.aktivRender = 0; });
    const t0 = Date.now();
    await page.keyboard.type("x".repeat(100), { delay: 70 });   // ~7 s de frappe continue
    const dauer = Date.now() - t0;
    out.p3 = await page.evaluate(() => ({ n: window.__bank.gesendet.length, an: [...new Set(window.__bank.gesendet.map((x) => x[1]))], aktivRender: window.__bank.aktivRender }));
    out.p3.dauerMs = dauer;
    console.log("P3", JSON.stringify(out.p3));
    await page.close();
  }, 120000);

  it("kein Netz außer localhost", () => { console.log("FREMD", JSON.stringify(fremd)); expect(fremd).toEqual([]); });
});
