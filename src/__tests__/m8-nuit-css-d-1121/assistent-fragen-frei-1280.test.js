// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-assistent-fragen (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Assistenz › Josan-Assistent (?dev=dispo, profil Administrator, fenêtre 1280 × 800 et 1440 × 900).
//  La barre de saisie colle en bas de l'écran ; le bouton flottant « J » (.jd-knopf, fixe, 56 px, à 16 px du
//  bord) est posé au même endroit. GF-15 (styles.js l. 19229) réservait sa place :
//  padding-right:calc(56px + var(--sp-4)). La refonte (src/styles/refonte/assistenz.js l. 255) repose
//  « padding:14px 20px » sur la même barre et annule la réserve : le bouton « Fragen » (1159–1233) passe
//  SOUS le bouton flottant (1208–1264) — 25 px sur 74, le « n » de « Fragen » est caché.
//
//  ROUGE : les deux rectangles se recouvrent.   VERT : aucun recouvrement, clair et sombre, 1280 et 1440.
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

async function messung(dunkel, breite, hoehe) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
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
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-assistent']").click());
  await page.waitForSelector(".ja-gross .ja-eingabe .ja-btn-stark", { timeout: 60000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const r = (e) => { const x = e.getBoundingClientRect(); return { l: Math.round(x.left), r: Math.round(x.right), t: Math.round(x.top), b: Math.round(x.bottom) }; };
    const fragen = r(document.querySelector(".ja-gross .ja-eingabe .ja-btn-stark")), knopf = r(document.querySelector(".jd-knopf"));
    const quer = Math.max(0, Math.min(fragen.r, knopf.r) - Math.max(fragen.l, knopf.l)), hoch = Math.max(0, Math.min(fragen.b, knopf.b) - Math.max(fragen.t, knopf.t));
    return { thema: document.documentElement.dataset.theme, fragen, knopf, quer, hoch, feld: document.querySelector(".ja-gross .ja-inp").getBoundingClientRect().width,
      hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  });
  await ctx.close();
  return m;
}

describe("css-d-assistent-fragen · le bouton flottant « J » ne recouvre pas « Fragen »", () => {
  for (const [dunkel, breite, hoehe] of [[false, 1280, 800], [true, 1280, 800], [false, 1440, 900]]) {
    it(`${dunkel ? "sombre" : "clair"} ${breite} × ${hoehe} : aucun recouvrement`, async () => {
      const m = await messung(dunkel, breite, hoehe);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      expect(m.quer > 0 && m.hoch > 0, `« Fragen » ${m.fragen.l}–${m.fragen.r} × ${m.fragen.t}–${m.fragen.b} sous « J » ${m.knopf.l}–${m.knopf.r} × ${m.knopf.t}–${m.knopf.b} : ${m.quer} × ${m.hoch} px`).toBe(false);
      expect(m.feld, "le champ de saisie reste large").toBeGreaterThan(500);
      expect(m.hScroll).toBeLessThanOrEqual(0);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
