// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-akte-probe-hover (base N2 2fa30c8c64) — BANC ROUGE PUIS VERT.
//
//  Baustellen-Postfach (?dev=dispo, profil Administrator, fenêtre 1280 × 800) › « Akte » › section « Audit-Probe » :
//  le bouton « Audit-Probe » (data-anker akte.audit-probe-starten) est le geste principal de l'écran, or à encre foncée
//  (styles.js l. 16291). En SOMBRE, la règle [data-theme=dark] .akt-mehr (l. 9270) lui donne l'encre or sur ardoise ;
//  au SURVOL, la règle l. 16293 repose le fond or sans reposer l'encre : or sur or = 1,00:1, le libellé disparaît.
//
//  ROUGE : sombre, survolé, < 4,5:1.   VERT : survolé ≥ 4,5:1 en clair et en sombre ; au repos inchangé.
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
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-postfach']").click());
  await page.locator("button").filter({ hasText: /^\s*Akte\s*$/ }).first().click({ timeout: 60000 });
  await page.locator("[data-anker='akte.audit-probe-starten']").hover({ timeout: 60000 });   // survol seul : aucun clic, la probe ne part pas
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll("[data-anker='akte.audit-probe-starten']")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
        return { text: e.className + " " + e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

describe("css-d-akte-probe-hover · « Audit-Probe » survolé se lit (≥ 4,5:1) à 1280 px", () => {
  for (const dunkel of [false, true]) {
    it(`${dunkel ? "sombre" : "clair (inchangé)"} : le bouton survolé ≥ 4,5:1`, async () => {
      const m = await glocke(dunkel);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      expect(m.namen.some((n) => n.text.includes("Audit-Probe"))).toBe(true);
      for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(m.hScroll).toBeLessThanOrEqual(0);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
