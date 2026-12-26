// La Lage au téléphone : un long bloc garde sa boîte (ordre du Chef, 24.12.). DONNÉES INVENTÉES, vrai navigateur.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { chromium } from "playwright";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.."), SEITE = "/src/modules/smart/__tests__/browser/lage-kasten.html";
describe("Kästen der Lage am Telefon", () => {
  let server, browser, basis;
  beforeAll(async () => {
    server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
    await server.listen(); basis = `http://127.0.0.1:${server.httpServer.address().port}`; browser = await chromium.launch();
  }, 120000);
  afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });
  const seite = async (breite) => {
    const p = await browser.newPage({ viewport: { width: breite, height: 800 } }), fehler = []; p.on("pageerror", (e) => fehler.push(String(e))); p.fehler = fehler;
    await p.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
    await p.goto(`${basis}${SEITE}`, { timeout: 120000 }); await p.waitForSelector('[data-anker="lage.rest"]', { timeout: 90000 }); await p.waitForTimeout(500); return p;
  };
  const lesen = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-anker="lage.rest"]>*')].map((e) => [e.dataset.anker, { kasten: e.dataset.kasten || null, hoch: Math.round(e.getBoundingClientRect().height), knopf: e.querySelector(":scope>.lk-knopf")?.textContent || null }])));
  it("le long bloc montre ses premières lignes et le nombre ; le court et ce qui est à décider restent entiers ; un appui ouvre tout, un autre referme", async () => {
    const p = await seite(390); let s = await lesen(p);
    expect(s["lage.lang"]).toMatchObject({ kasten: "zu", knopf: "Alles zeigen · 20 Zeilen" });
    expect(s["lage.lang"].hoch).toBeLessThan(230); const hoch = s["lage.lang"].hoch; expect(s["lage.kurz"].kasten).toBe(null); expect(s["start.aufgaben"].kasten).toBe(null); expect(s["start.aufgaben"].hoch).toBeGreaterThan(800);
    await p.click(".lk-knopf"); s = await lesen(p); expect(s["lage.lang"]).toMatchObject({ kasten: "auf", knopf: "Weniger zeigen" }); expect(s["lage.lang"].hoch).toBeGreaterThan(800);
    await p.click(".lk-knopf"); expect((await lesen(p))["lage.lang"].hoch).toBe(hoch); expect(p.fehler).toEqual([]); await p.close();
  }, 120000);
  it("un lien ou la touche Tab qui mène dans la boîte l'ouvre d'abord ; le bloc qui se vide ou s'en va ne laisse rien", async () => {
    const p = await seite(390); expect(await p.evaluate(() => window.faltenOeffnen("lang.letzte"))).toBe(1); await p.waitForTimeout(100); expect((await lesen(p))["lage.lang"].kasten).toBe("auf");
    await p.click(".lk-knopf"); await p.evaluate(() => document.querySelector('[data-anker="lang.letzte"] button').focus()); await p.waitForTimeout(100); expect((await lesen(p))["lage.lang"].kasten).toBe("auf");
    await p.evaluate(() => window.setN(2)); await p.waitForTimeout(400); expect((await lesen(p))["lage.lang"]).toMatchObject({ kasten: null, knopf: null });
    await p.evaluate(() => window.setN(30)); await p.waitForTimeout(400); await p.evaluate(() => window.setDa(false)); await p.waitForTimeout(400); expect(Object.keys(await lesen(p))).toEqual(["lage.kurz", "lage.text", "start.aufgaben"]); expect(p.fehler).toEqual([]); await p.close();
  }, 120000);
  it("la coupe tombe entre deux lignes ; un bloc sans liste reste entier ; ouvert, il le reste au retour", async () => {
    const p = await seite(390); expect((await lesen(p))["lage.text"]).toMatchObject({ kasten: null, knopf: null });
    expect(await p.evaluate(() => { const e = document.querySelector('[data-anker="lage.lang"]'), rand = e.querySelector(".lk-knopf").getBoundingClientRect().top; return [...e.querySelectorAll("li button")].filter((x) => { const r = x.getBoundingClientRect(); return r.top < rand - 1 && r.bottom > rand + 1; }).length; })).toBe(0);
    await p.click(".lk-knopf"); await p.reload(); await p.waitForSelector(".lk-knopf"); expect((await lesen(p))["lage.lang"].kasten).toBe("auf"); await p.close();
  }, 120000);
  it("au bureau et à l'impression : aucune boîte", async () => {
    const p = await seite(1280); expect((await lesen(p))["lage.lang"].kasten).toBe(null); await p.close();
    const q = await seite(390); await q.emulateMedia({ media: "print" }); expect((await lesen(q))["lage.lang"].hoch).toBeGreaterThan(800); await q.close();
  }, 120000);
});
