// ============================================================
//  M3-DF (08.12) — « Mein digitaler Zwilling » + étapes de profil MESURÉ dans Chromium (scène browser/mein-profil-schritte.jsx).
//  AVANT (clé AUS = la prod) et APRÈS (clé AN), standard et premium, 440 et 1280 px, clair et sombre :
//  aucun débord horizontal ; contraste ≥ 4.5 de tout texte sur son fond ; APRÈS : les lignes « über Profil » / « Teil 2/2 »
//  et le bloc « Vom Netz gestartete Schritte » sont là ; AVANT : l'état vide d'hier (sans fonction).
//  DF_CAPTURES=<dossier> : les captures (aucune n'est commitée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/mein-profil-schritte.html";
const CAPTURES = process.env.DF_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(query, breite, name) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector("[data-anker='mein-zwilling'] h2", { timeout: 90000 });
  await page.waitForTimeout(600);
  const m = await page.evaluate(() => {
    const lum = (c) => { const x = c.match(/[\d.]+/g); if (!x) return null; const [r, g, b] = x.slice(0, 3).map((v) => { const w = +v / 255; return w <= 0.03928 ? w / 12.92 : ((w + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const grund = (el) => { let e = el; while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return "rgb(255, 255, 255)"; };
    const kontrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(grund(el)); if (a == null || b == null) return 21; const [h, d] = a > b ? [a, b] : [b, a]; return (h + 0.05) / (d + 0.05); };
    const wurzel = document.querySelector("[data-anker='mein-zwilling']");
    const texte = [...wurzel.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const schwach = texte.map((e) => ({ t: e.textContent.trim().slice(0, 40), k: kontrast(e) })).filter((x) => x.k < 4.5);
    return { debord: document.documentElement.scrollWidth - window.innerWidth, schwach, text: wurzel.innerText,
      leer: wurzel.getAttribute("data-leer") === "ja", netz: !!wurzel.querySelector("[data-anker='tagesbericht.netz.schritt_ende']") };
  });
  if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, `${name}.png`), fullPage: true });
  await page.close();
  return m;
}

describe("Mein Zwilling + profil : avant / après, 440 / 1280, clair / sombre", () => {
  for (const premium of ["0", "1"]) for (const p of ["ohne", "voll"]) for (const breite of [440, 1280]) for (const dark of ["0", "1"]) {
    const tag = `${premium === "1" ? "premium" : "std"}-${p}-${breite}-${dark === "1" ? "dunkel" : "hell"}`;
    it(tag, async () => {
      const vor = await messen(`p=${p}&premium=${premium}&dark=${dark}`, breite, `vorher-${tag}`);
      const nach = await messen(`p=${p}&premium=${premium}&dark=${dark}&an=1`, breite, `nachher-${tag}`);
      for (const m of [vor, nach]) {
        expect(m.debord, tag).toBeLessThanOrEqual(0);
        expect(m.schwach, tag).toEqual([]);
      }
      expect(vor.text).not.toContain("über Profil");
      expect(vor.netz).toBe(false);
      if (p === "ohne") expect(vor.leer).toBe(true);
      expect(nach.text).toContain("über Profil");
      expect(nach.text).toContain("Teil 2/2");
      expect(nach.leer).toBe(false);
      expect(nach.netz).toBe(true);
      expect(nach.text).toContain("Vom Netz gestartete Schritte");
    }, 180000);
  }
});
