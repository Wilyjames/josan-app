// ============================================================
//  TB.2 · FIX10 (jeton M8) — « Abbrechen » de la boîte de question (components/Bestaetigen.jsx) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, ?dev=dispo, Administrator, 1280 × 800, réseau bloqué hors 127.0.0.1) :
//  Disposition → Cockpit → « als abgerechnet markieren » ouvre la question ; pointeur SUR « Abbrechen ».
//  Au survol, la règle de la maison `.btn-ghost:hover` passe l'encre à l'or C.primDeep (#8A6A1F) sur le fond
//  var(--flaeche-tief) (#EEEAE1) : 4,20:1 en clair (sombre : 10,74:1). Au repos : 16,21:1 / 9,33:1.
//  Correctif : Abbrechen porte le jeton var(--tinte) en ligne (styles.js intouché).
//
//  ROUGE : < 4,5:1 en clair au survol.   VERT : ≥ 4,5:1 au repos ET au survol, clair ET sombre.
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

async function abbrechen(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByRole("button").filter({ hasText: /^Administrator/ }).first().click({ timeout: 120000 });
  await page.waitForSelector("[data-anker='menue-eintrag-cockpit']", { timeout: 120000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-cockpit']").click());
  await page.getByRole("button", { name: "als abgerechnet markieren" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".frage-box .btn-ghost", { timeout: 60000 });
  await page.evaluate((d) => { document.documentElement.dataset.theme = d ? "dark" : "light"; }, dunkel);
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  await page.waitForTimeout(400);
  const messen = () => page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    const e = document.querySelector(".frage-box .btn-ghost"), s = getComputedStyle(e);
    const f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
    return { text: e.textContent.trim(), farbe: s.color, fond: "rgb(" + b.join(",") + ")", ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 };
  });
  const ruhe = await messen();
  await page.hover(".frage-box .btn-ghost");
  await page.waitForTimeout(300);
  const hover = await messen();
  await ctx.close();
  return { ruhe, hover };
}

describe("FIX10 · « Abbrechen » de la question se lit (≥ 4,5:1), au repos et au survol, clair et sombre", () => {
  for (const [dunkel, nom] of [[false, "clair"], [true, "sombre"]]) {
    it(`${nom} : « Abbrechen » ≥ 4,5:1 au repos et sous le pointeur`, async () => {
      const m = await abbrechen(dunkel);
      expect(m.ruhe.text).toBe("Abbrechen");
      expect(m.ruhe.ratio, `repos : ${m.ruhe.farbe} sur ${m.ruhe.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(m.hover.ratio, `survol : ${m.hover.farbe} sur ${m.hover.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
