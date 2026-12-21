// ============================================================
//  M8.css-mobile · nuit du 21.11.2026 · lot css-m-glocke-zeit (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, monde ?dev=ma&welt=palette&mid=ma-13, 390 × 844 tactile,
//  réseau bloqué hors 127.0.0.1), la cloche ouverte (Benachrichtigungen) :
//  l'heure d'une notification (.nc-zeit, 12 px gras, « Jetzt », « vor 5 Min. ») est #9AA0A8 sur blanc
//  = 2,6:1 en clair. En sombre la même teinte passe.
//
//  ROUGE : clair < 4,5:1.   VERT : clair ≥ 4,5:1 sous @media(max-width:560px), sombre inchangé ≥ 4,5:1.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function glocke(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.locator("[data-anker=schale-glocke-knopf]").first().click();
  await page.waitForSelector(".nc-zeit", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll(".nc-zeit")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
        return { text: e.textContent.trim().slice(0, 20), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

describe("css-m-glocke-zeit · l'heure d'une notification se lit (≥ 4,5:1) à 390 px", () => {
  it("clair : chaque heure ≥ 4,5:1 sur le fond de la cloche", async () => {
    const m = await glocke(false);
    expect(m.thema).toBe("light");
    expect(m.namen.length).toBeGreaterThan(0);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(m.hScroll).toBeLessThanOrEqual(0);
  }, 240000);

  it("sombre : chaque heure ≥ 4,5:1 (inchangé)", async () => {
    const m = await glocke(true);
    expect(m.thema).toBe("dark");
    expect(m.namen.length).toBeGreaterThan(0);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
