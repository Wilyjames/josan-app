// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-lnw-bearbeiten (EMPILÉ sur css-d-glocke-schliessen, 90aaed4ec3) — BANC ROUGE PUIS VERT.
//
//  Leistungsnachweise (?dev=dispo, profil Administrator, fenêtre 1280 × 800) › « 📄 Dokument öffnen » › « ✎ Bearbeiten » :
//  le panneau de correction à la main (LnwBearbeiten, .lnwb). Deux textes y sont #9AA0A8 en clair :
//   · le MOTIF d'une colonne que l'on ne remplit pas ici (.lnwb-grund, styles.js l. 11653) : 2,64:1 sur blanc ;
//   · la ligne d'explication / de pied (.lnwb-leer, l. 11638) : 2,20:1 et 2,40:1 sur crème.
//  Ce sont des phrases à lire, pas un décor : seuil 4,5:1.
//
//  ROUGE : clair < 4,5:1.   VERT : clair ≥ 4,5:1, sombre inchangé ≥ 4,5:1.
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
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-ln']").click());
  await page.locator("button").filter({ hasText: "Dokument öffnen" }).first().click({ timeout: 60000 });
  await page.locator("[data-testid=dka-bearbeiten]").first().click({ timeout: 60000 });
  await page.waitForSelector("[data-testid=lnw-bearbeiten] .lnwb-leer", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return { thema: document.documentElement.dataset.theme, hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      namen: [...document.querySelectorAll(".lnwb details[open] .lnwb-grund, .lnwb details[open] .lnwb-leer, .lnwb > .lnwb-leer")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
        const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
        return { text: e.className + " " + e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; }) };
  });
  await ctx.close();
  return m;
}

describe("css-d-lnw-bearbeiten · motifs et explications du panneau « Bearbeiten » se lisent (≥ 4,5:1) à 1280 px", () => {
  it("clair : chaque motif (.lnwb-grund) et chaque explication (.lnwb-leer) ≥ 4,5:1 sur son fond", async () => {
    const m = await glocke(false);
    expect(m.thema).toBe("light");
    expect(m.namen.some((n) => n.text.startsWith("lnwb-grund"))).toBe(true);
    expect(m.namen.some((n) => n.text.startsWith("lnwb-leer"))).toBe(true);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(m.hScroll).toBeLessThanOrEqual(0);
  }, 240000);

  it("sombre : motifs et explications ≥ 4,5:1 (inchangé)", async () => {
    const m = await glocke(true);
    expect(m.thema).toBe("dark");
    expect(m.namen.length).toBeGreaterThan(0);
    for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
    expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
  }, 240000);
});
