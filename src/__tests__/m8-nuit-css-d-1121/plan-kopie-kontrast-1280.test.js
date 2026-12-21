// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-plan-kopie (EMPILÉ sur css-d-kunden-regeln) — BANC ROUGE PUIS VERT.
//
//  Wochenplan (?dev=dispo, profil Einsatzleitung, fenêtre 1280 × 800), un Kasten ouvert, deux fenêtres de 2e niveau :
//   · « ⧉ Tag duplizieren » : l'état de chaque jour (.dup-tag-stand, styles.js l. 14922 — « 07:00-17:00 · 2 Personen »,
//     « frei ») garde en SOMBRE l'encre du thème clair : #5F6672 sur #1B222D = 2,76:1 (2,43:1 sur le jour coché) ;
//   · « ⇄ Übertragen » : la valeur de chaque poste (.ueb-wert, l. 14934) 2,76:1 en sombre ; « = überall gleich »
//     (.ueb-stand, l. 14936) vert sombre 2,50:1 en sombre ; la pastille « gelöscht » (.ueb-frisch, l. 14935)
//     or #C9A44C sur blanc = 2,36:1 en CLAIR ; le compteur du groupe « 0/7 » (.ueb-zahl, l. 14929) 2,76:1 en sombre.
//
//  ROUGE : un de ces textes < 4,5:1.   VERT : tous ≥ 4,5:1, clair et sombre.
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

async function fenster(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.addInitScript((d) => { try { if (d) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ } }, dunkel);
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Einsatzleitung/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-plan']").click());
  await page.locator(".geld-banner .linkbtn").filter({ hasText: "mehrfach eingeplant" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".k2-detail .k2-dayh", { timeout: 60000 });
  const MESS = (sel) => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    return [...document.querySelectorAll(sel)].filter((e) => e.getBoundingClientRect().width > 0).map((e) => {
      const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
      return { text: String(e.className).split(" ")[0] + " " + e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; });
  };
  await page.locator(".k2-detail button").filter({ hasText: "Tag duplizieren" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".dup-tag-stand", { timeout: 60000 });
  await page.waitForTimeout(500);
  const dup = await page.evaluate(MESS, ".dup-tag:not(.aus) .dup-tag-stand");
  await page.locator(".modal button").filter({ hasText: /^Abbrechen$/ }).first().click({ timeout: 60000 });   // on referme sans rien dupliquer
  await page.waitForSelector(".dup-tag-stand", { state: "detached", timeout: 60000 });
  await page.locator(".k2-detail button").filter({ hasText: "Übertragen" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".ueb-wert", { timeout: 60000 });
  await page.waitForTimeout(500);
  const ueb = await page.evaluate(MESS, ".ueb-wert, .ueb-stand, .ueb-frisch, .ueb-zahl");
  const m = { thema: await page.evaluate(() => document.documentElement.dataset.theme), namen: [...dup, ...ueb], hScroll: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) };
  await ctx.close();
  return m;
}

describe("css-d-plan-kopie · « Tag duplizieren » et « Übertragen » se lisent (≥ 4,5:1) à 1280 px", () => {
  for (const dunkel of [false, true]) {
    it(`${dunkel ? "sombre" : "clair"} : états des jours, valeurs, « überall gleich », pastille ≥ 4,5:1`, async () => {
      const m = await fenster(dunkel);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      for (const k of ["dup-tag-stand", "ueb-wert", "ueb-stand"]) expect(m.namen.some((n) => n.text.startsWith(k)), k + " rendu").toBe(true);
      for (const n of m.namen) expect(n.ratio, `« ${n.text} » ${n.farbe} sur ${n.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(m.hScroll).toBeLessThanOrEqual(0);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
