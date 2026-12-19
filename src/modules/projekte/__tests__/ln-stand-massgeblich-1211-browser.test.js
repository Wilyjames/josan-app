// ============================================================
//  PROJEKTE · LN-STAND MASSGEBLICH (clé projekte:ln_stand_massgeblich_1211) — MESURÉ dans Chromium : le VRAI LvLosePanel
//  (Nachtrag-Modell) sous la VRAIE feuille (scène browser/ln-stand-1211.jsx), données INVENTÉES, aucun réseau.
//  390 et 1440 px, clair ET sombre, AN et AUS : aucun débordement horizontal de la page ni de la carte ; AN : la carte
//  « Stand laut gesendeten LN », les barres de consommation, le dépassement signalé, les Entwürfe « automatisch aus LN » ;
//  AUS : rien de neuf. Captures : LNST_CAPTURES=<dossier> (sinon aucune image écrite).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser/ln-stand-1211.html";
const JETZT = new Date("2026-11-20T11:00:00+01:00");
const BILDER = process.env.LNST_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  const { paieAttrappe } = await import(path.join(WURZEL, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)
  server = await createServer({ root: WURZEL, plugins: [paieAttrappe()], configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function szene({ breite, dunkel, an, v, leer = false }) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e)));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(`${basis}${SEITE}?ln=${an ? 1 : 0}&v=${encodeURIComponent(v)}&dark=${dunkel ? 1 : 0}${leer ? "&leer=1" : ""}`);
  await page.waitForSelector('[data-testid="nachtrag-modell"]', { timeout: 90000 });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const doc = document.documentElement;
    const karten = [...document.querySelectorAll(".lnst")].map((k) => ({ scroll: k.scrollWidth - k.clientWidth, rechts: k.getBoundingClientRect().right }));
    const zeilen = [...document.querySelectorAll(".lnst-zeile")].map((z) => z.scrollWidth - z.clientWidth);
    return { seite: doc.scrollWidth - doc.clientWidth, breite: doc.clientWidth, karten, zeilen, text: document.body.innerText,
      auto: document.querySelectorAll('[data-testid="nm-auto"]').length, balken: document.querySelectorAll(".lnst-balken i").length };
  });
  if (BILDER) {
    const name = `lnst-${an ? "an" : "aus"}-${v.replace(":", "-")}${leer ? "-leer" : ""}-${breite}-${dunkel ? "dunkel" : "hell"}.png`;
    await page.screenshot({ path: path.join(BILDER, name), fullPage: true });
  }
  await page.close();
  return { ...m, fehler };
}

describe("LN-Stand maßgeblich · Chromium 390 / 1440, clair / sombre", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    it(`${breite} px · ${dunkel ? "sombre" : "clair"} · AN : carte, barres, dépassement, Entwürfe automatiques, aucun débordement`, async () => {
      for (const v of ["cockpit", "los:los-of", "nachtraege"]) {
        const m = await szene({ breite, dunkel, an: true, v });
        expect(m.fehler, v).toEqual([]);
        expect(m.seite, `${v} : page`).toBeLessThanOrEqual(0);
        for (const k of m.karten) { expect(k.scroll, `${v} : carte`).toBeLessThanOrEqual(0); expect(k.rechts, v).toBeLessThanOrEqual(m.breite + 0.5); }
        for (const z of m.zeilen) expect(z, `${v} : ligne`).toBeLessThanOrEqual(0);
        if (v === "cockpit") { expect(m.text).toContain("Stand laut gesendeten LN"); expect(m.text).toContain("F-2026-0008"); }
        if (v === "los:los-of") { expect(m.balken).toBeGreaterThan(3); expect(m.text).toContain("über Soll"); expect(m.text).toContain("es zählt der LN"); }
        if (v === "nachtraege") expect(m.auto).toBe(3);   // Mehrmenge 01.02.0010 · Mehrleistung D · Sonntag Sicherungspersonal 01.02.0040 absent du LV
      }
      const leer = await szene({ breite, dunkel, an: true, v: "cockpit", leer: true });
      expect(leer.text).toContain("Noch kein gesendeter LN");
      expect(leer.seite).toBeLessThanOrEqual(0);
    }, 240000);
    it(`${breite} px · ${dunkel ? "sombre" : "clair"} · AUS : rien de neuf`, async () => {
      for (const v of ["cockpit", "los:los-of", "nachtraege"]) {
        const m = await szene({ breite, dunkel, an: false, v });
        expect(m.fehler, v).toEqual([]);
        expect(m.karten).toEqual([]);
        expect(m.auto).toBe(0);
        expect(m.text).not.toContain("gesendeten LN");
      }
    }, 240000);
  }
});
