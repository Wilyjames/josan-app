// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-frage-gefahr (base 3858760959) — BANC ROUGE PUIS VERT.
//
//  Mesuré au navigateur (vite + Chromium, ?dev=dispo, Administrator, 1280 × 800, réseau bloqué hors 127.0.0.1) :
//  Disposition → Cockpit → « als abgerechnet markieren » ouvre la question frage() en mode GEFAHR.
//  Son bouton de confirmation (« Ja, markieren », .frage-box .btn-prim) reçoit en ligne le fond rouge C.red
//  (components/Bestaetigen.jsx) mais garde l'encre sombre de .btn-prim, faite pour l'or : 2,06:1, clair ET sombre.
//  Toute question « gefahr » de l'app (löschen, verwerfen, zurücksetzen …) passe par ce bouton.
//
//  ROUGE : < 4,5:1 dans les deux thèmes.   VERT : ≥ 4,5:1 dans les deux thèmes ; « Abbrechen » inchangé ≥ 4,5:1.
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

async function frageGefahr(dunkel) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  await page.getByRole("button").filter({ hasText: /^Administrator/ }).first().click({ timeout: 120000 });
  await page.waitForSelector("[data-anker='menue-eintrag-cockpit']", { timeout: 120000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-cockpit']").click());
  await page.getByRole("button", { name: "als abgerechnet markieren" }).first().click({ timeout: 60000 });
  await page.waitForSelector(".frage-box .btn-prim", { timeout: 60000 });
  // le thème se pose comme le fait l'app (applyUi) : data-theme sur <html>
  await page.evaluate((d) => { document.documentElement.dataset.theme = d ? "dark" : "light"; }, dunkel);
  await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important;animation:none!important}" });
  await page.waitForTimeout(400);
  const m = await page.evaluate(() => {
    const cv = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const rgb = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
    const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    const fond = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c[3] > 0.95) return c.slice(0, 3); } return [255, 255, 255]; };
    const mass = (e) => { const s = getComputedStyle(e), f = rgb(s.color).slice(0, 3), b = fond(e), a = lum(f), c = lum(b);
      return { text: e.textContent.trim().slice(0, 24), farbe: s.color, fond: "rgb(" + b.join(",") + ")", bild: s.backgroundImage, ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 100) / 100 }; };
    return { thema: document.documentElement.dataset.theme, ja: mass(document.querySelector(".frage-box .btn-prim")), nein: mass(document.querySelector(".frage-box .btn-ghost")) };
  });
  await ctx.close();
  return m;
}

describe("css-d-frage-gefahr · le bouton rouge d'une question « gefahr » se lit (≥ 4,5:1) à 1280 px", () => {
  for (const [dunkel, nom] of [[false, "clair"], [true, "sombre"]]) {
    it(`${nom} : « Ja, markieren » ≥ 4,5:1 sur son fond rouge ; « Abbrechen » ≥ 4,5:1`, async () => {
      const m = await frageGefahr(dunkel);
      expect(m.thema).toBe(dunkel ? "dark" : "light");
      expect(m.ja.bild, "le fond du bouton est une couleur pleine (posée en ligne)").toBe("none");
      expect(m.ja.ratio, `« ${m.ja.text} » ${m.ja.farbe} sur ${m.ja.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(m.nein.ratio, `« ${m.nein.text} » ${m.nein.farbe} sur ${m.nein.fond}`).toBeGreaterThanOrEqual(4.5);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
});
