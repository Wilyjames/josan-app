// ============================================================
//  Z1 · t7 (13.12), lignes 144 + 188 — « Mein digitaler Zwilling » servi par la file PAR PROFIL, MESURÉ dans Chromium
//  (scène browser/t7-mein-zwilling-profil.jsx). AVANT (clé AUS) et APRÈS (clé zwilling:q2_konzept_1213 + ein_zustand),
//  standard, premium et D1, 390, 1440 et 2560 px, clair et sombre : aucun débord horizontal ; contraste ≥ 4.5 de tout
//  texte sur son fond ; aucun <select>, aucun champ date ; APRÈS : « Übernehmen nur durch Träger der Funktion » sans
//  bouton, « über deine Funktion », la Vertretung en profils ; AVANT : rien de cela.
//  T7_CAPTURES=<dossier> : les captures.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/t7-mein-zwilling-profil.html";
const CAPTURES = process.env.T7_CAPTURES || "";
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
      verboten: document.querySelectorAll("select, input[type='date']").length,
      ohneKnopf: [...wurzel.querySelectorAll("[data-auftrag='tba-cccccccc-0001'] button")].length,
      knoepfe: wurzel.querySelectorAll("[data-geste='uebernehmen']").length };
  });
  if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, `${name}.png`), fullPage: true });
  await page.close();
  return m;
}

describe("Mein Zwilling par profil : avant / après, std / premium / D1, 390 / 1440 / 2560, clair / sombre", () => {
  for (const v of ["std", "premium", "d1"]) for (const breite of [390, 1440, 2560]) for (const dark of ["0", "1"]) {
    const tag = `${v}-${breite}-${dark === "1" ? "dunkel" : "hell"}`;
    it(tag, async () => {
      const vor = await messen(`v=${v}&dark=${dark}`, breite, `vorher-${tag}`);
      const nach = await messen(`v=${v}&dark=${dark}&an=1`, breite, `nachher-${tag}`);
      for (const m of [vor, nach]) {
        expect(m.debord, tag).toBeLessThanOrEqual(0);
        expect(m.schwach, tag).toEqual([]);
        expect(m.verboten, tag).toBe(0);
      }
      expect(vor.text).not.toContain("nur durch Träger");
      expect(vor.text).not.toMatch(/über deine Funktion(?!en)/);
      expect(vor.knoepfe).toBe(2);
      expect(nach.text).toContain("Übernehmen nur durch Träger der Funktion");
      expect(nach.text).toMatch(/über deine Funktion(?!en)/);
      expect(nach.text).toContain("Materialwirtschaft");
      expect(nach.ohneKnopf).toBe(0);
      expect(nach.knoepfe).toBe(2);
      expect(nach.text).not.toMatch(/tba-|kette:|netz:|profil:|nur_traeger|ueber_funktion/);
    }, 180000);
  }
});
