// ============================================================
//  04.12.2026 · M40-BV1 — PORTE VISUELLE du lot B2 (ordre de la propriétaire, travail/M10/PORTE-VISUELLE-1204.md) :
//  la marque « im Auftrag » d'un Tankbeleg (StellvertretendMarke), dont B2 #8 corrige le jour. Les autres écrans de B2
//  (LN Zu prüfen, RE setzen, Rechnungen, Tankbelege, Erlös je Schicht) sont dans le périmètre de M13 : capturés, non
//  retouchés ici. Chromium, vraie feuille de l'app dans la coque, carte des clés de PROD, 390 et 1280, clair et sombre,
//  DONNÉES INVENTÉES, réseau bloqué hors 127.0.0.1.
//  Bornes : 0 erreur JS, 0 débordement horizontal ; la marque dit le jour de BERLIN (01.12.2026 pour 30.11 23:30Z),
//  sans emoji, sur les jetons du thème (pas le crème en dur en sombre), au plus 2 graisses, texte ≥ 4,5:1.
//  Captures : $B2_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/kraftstoff/__tests__/browser-b2/porte-visuelle.html";
const BILDER = process.env.B2_BILDER || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = () => {
  const rgb = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const p = m[1].split(",").map((x) => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F100}-\u{1F1FF}]/u;
  const marken = [...document.querySelectorAll("[data-anker='kraftstoff.beleg-stellvertretend-marke']")].map((m) => {
    const cs = getComputedStyle(m); const f = rgb(cs.color), g = rgb(cs.backgroundColor);
    const gew = [...new Set([...m.querySelectorAll("*"), m].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight))];
    return { text: m.textContent, bg: cs.backgroundColor, kontrast: (Math.max(lum(f), lum(g)) + 0.05) / (Math.min(lum(f), lum(g)) + 0.05), emoji: EMOJI.test(m.textContent), icon: !!m.querySelector("svg"), gew };
  });
  return { scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, marken };
};

describe("B2 · porte visuelle — la marque « im Auftrag » sous la carte de prod", () => {
  for (const tz of ["UTC", "Europe/Berlin"]) it(`marke (appareil en ${tz}) : 390/1280 × clair/sombre`, async () => {
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const ctx = await browser.newContext({ viewport: { width: breite, height: 900 }, timezoneId: tz, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
      const page = await ctx.newPage(); const fehler = []; page.on("pageerror", (e) => fehler.push(e.message));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?s=marke&dark=${dark ? 1 : 0}`, { timeout: 120000 });
      await page.waitForFunction(() => window.__bereit === true); await page.waitForTimeout(400);
      const m = await page.evaluate(messen);
      if (BILDER && tz === "UTC") await page.screenshot({ path: path.join(BILDER, `marke-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: true });
      expect(fehler).toEqual([]);
      expect(m.scroll, `${breite} ${dark} : débordement horizontal`).toBeLessThanOrEqual(0);
      expect(m.marken.length).toBe(3);
      for (const k of m.marken) {
        expect(k.text, "le jour de Berlin").toContain("am 01.12.2026");
        expect(k.emoji, "pas d'emoji isolé").toBe(false);
        expect(k.icon, "l'icône du design system").toBe(true);
        expect(k.kontrast, `${breite} ${dark} : contraste ${k.kontrast.toFixed(2)}`).toBeGreaterThanOrEqual(4.5);
        expect(k.gew.length, `graisses ${k.gew}`).toBeLessThanOrEqual(2);
        if (dark) expect(k.bg, "sombre : pas le crème codé en dur").not.toBe("rgb(255, 244, 214)");
      }
      await ctx.close();
    }
  }, 300000);
});
