// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-ma-angeheftet (base N1 8986bb8c7f) — BANC ROUGE PUIS VERT.
//
//  App Mitarbeiter (?dev=ma&welt=palette&mid=ma-13, fenêtre 1280 × 800) › Team › « Sakra-Kanal » :
//  la barre « Angeheftet … » (.mx-cbar, src/styles/ma-app.js l. 533) est posée sur le bleu nuit --mx-nacht,
//  qui ne bascule PAS avec le thème ; son texte est var(--mx-linie-stark), qui bascule : en SOMBRE il devient
//  un gris foncé sur le bleu nuit = 1,93:1. En clair il reste clair (inchangé).
//
//  ROUGE : sombre < 4,5:1.   VERT : sombre ≥ 4,5:1, clair inchangé ≥ 4,5:1.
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
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=ma&welt=palette&mid=ma-13");
  await page.waitForSelector("[data-anker=ma-tabbar]", { timeout: 120000 });
  await page.waitForTimeout(800);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.locator("[data-anker=ma-tabbar] button").filter({ hasText: /^Team/ }).first().click({ timeout: 60000 });
  await page.locator(".maapp button").filter({ hasText: "Sakra-Kanal" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".mx-cbar span", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll(".mx-cbar span, .mx-cbar span b")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
        return { text: e.className + " " + e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

describe("css-d-ma-angeheftet · la barre « Angeheftet » du Sakra-Kanal se lit (≥ 4,5:1) à 1280 px", () => {
  for (const dunkel of [false, true]) {
    it(`${dunkel ? "sombre" : "clair (inchangé)"} : le texte épinglé ≥ 4,5:1 sur le bleu nuit`, async () => {
      const m = await glocke(dunkel);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      expect(m.namen.some((n) => n.text.includes("Angeheftet"))).toBe(true);
      for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(m.hScroll).toBeLessThanOrEqual(0);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
