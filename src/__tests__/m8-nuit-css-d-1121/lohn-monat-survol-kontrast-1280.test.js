// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-lohn-monat-survol (base N2 2fa30c8c64) — BANC ROUGE PUIS VERT.
//  Lot accordé par M3 (OUI 8kma, DEMANDE 0x5b) : contraste SEUL, aucune ligne de calcul, aucun montant lu.
//
//  Lohn-Monat › « Lohnkosten für die Statistik » (?dev=dispo, profil Administrator, fenêtre 1280 × 800) :
//  les boutons « ‹ », « › » et « Heute » (.lka .st-nav button) prennent au survol l'or de fond var(--akzent)
//  comme ENCRE (LohnkostenAblage.jsx l. 42) → en CLAIR or #C9A44C sur blanc = 2,36:1.
//  En sombre la règle l. 47 (même poids, plus bas) garde var(--tinte) : sain, inchangé.
//
//  ROUGE : survolé < 4,5:1 en clair.   VERT : survolé ≥ 4,5:1 dans les deux thèmes, pour les trois boutons.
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

async function survol(dunkel, view, sel) {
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
  await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view);
  await page.waitForSelector(sel, { timeout: 60000 });
  for (let versuch = 0; versuch < 6; versuch++) {   // sous charge, un nouveau rendu fait perdre le survol : on survole de nouveau jusqu'à ce que :hover tienne
    await page.mouse.move(0, 0);
    await page.locator(sel).first().hover({ timeout: 60000 });   // survol seul : aucun clic
    await page.waitForTimeout(400);
    if (await page.evaluate((s) => document.querySelector(s)?.matches(":hover"), sel)) break;
  }
  const m = await page.evaluate((sel) => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    const e = document.querySelector(sel); let t = e;
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (/[\p{L}\p{N}]/u.test(n.nodeValue)) { t = n.parentElement; break; } }
    const f = rgb(getComputedStyle(t).color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
    return { thema: document.documentElement.dataset.theme, hover: e.matches(":hover"), text: e.textContent.trim().slice(0, 20), farbe: getComputedStyle(t).color, fond: "rgb(" + b.join(",") + ")",
      ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 };
  }, sel);
  await ctx.close();
  return m;
}

describe("css-d-lohn-monat-survol · « ‹ › Heute » survolés restent lisibles (≥ 4,5:1) à 1280 px", () => {
  for (const [sel, wort] of [[".lka .st-nav button:nth-of-type(1)", "‹"], [".lka .st-nav button:nth-of-type(2)", "›"], [".lka .st-nav .st-heute", "Heute"]]) {
    for (const dunkel of [false, true]) {
      it(`« ${wort} », ${dunkel ? "sombre (inchangé)" : "clair"} : survolé ≥ 4,5:1`, async () => {
        const m = await survol(dunkel, "lohnmonat", sel);
        expect(m.thema).toBe(dunkel ? "dark" : "light");
        expect(m.hover, "le bouton est bien survolé").toBe(true);
        expect(m.text).toBe(wort);
        expect(m.ratio, `« ${m.text} » ${m.farbe} sur ${m.fond}`).toBeGreaterThanOrEqual(4.5);
        expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
      }, 240000);
    }
  }
});
