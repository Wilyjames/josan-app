// ============================================================
//  K2 (05.12.2026) — « MEIN DIGITALER ZWILLING » DANS L'APP MITARBEITER (clé zwilling:mein_zwilling_ma_1205), MESURÉ dans
//  Chromium (scène browser/heute.jsx : le vrai Heute, la vraie feuille de l'app, la carte des clés de la prod, aucun réseau).
//   ① trois moments de Heute (vor, laeuft, frei — avec et sans Schicht) + le repli LageMitarbeiter × 390/1280 ×
//      clair/sombre, clé AN : la carte, une seule ; aucun débord horizontal ; rien de collé au bord (≥ 8 px du texte) ;
//      au plus 2 graisses de texte dans la carte ; contraste ≥ 4.5 (AA) ; aucun ModulKopf ; aucun bouton ni lien ;
//   ② clé AUS (la carte prod telle quelle) : aucune trace de la carte, aucune feuille propre posée.
//  K2_CAPTURES=<dossier> : les captures de la porte visuelle (deviceScaleFactor 2).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/k2-mein-zwilling-ma-1205/browser/heute.html";
const CAPTURES = process.env.K2_CAPTURES || "";
const J = (x) => JSON.stringify(x);
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(query, breite, mitKarte = true) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector("[data-anker='ma-heute']", { timeout: 90000 });
  if (mitKarte) await page.waitForSelector("[data-anker='mein-zwilling-ma']", { timeout: 30000 });
  await page.waitForTimeout(600);
  return page;
}
const messen = (page, wurzel) => page.evaluate((sel) => {
  const lum = (c) => { const m = c.match(/[\d.]+/g); if (!m) return null; const [r, g, b] = m.slice(0, 3).map((x) => { const v = +x / 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const grund = (el) => { let e = el; while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return "rgb(255, 255, 255)"; };
  const kontrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(grund(el)); if (a == null || b == null) return 21; const [h, d] = a > b ? [a, b] : [b, a]; return (h + 0.05) / (d + 0.05); };
  const k = document.querySelector(sel);
  if (!k) return null;
  const texte = [...k.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.getClientRects().length);
  const kb = k.getBoundingClientRect();
  // la boîte du TEXTE (pas celle de l'élément, dont la marge intérieure fait justement l'écart au bord)
  const textBox = (e) => { const rg = document.createRange(); const rs = [...e.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim())
    .flatMap((n) => { rg.selectNodeContents(n); return [...rg.getClientRects()]; });
    return rs.length ? { left: Math.min(...rs.map((r) => r.left)), right: Math.max(...rs.map((r) => r.right)) } : e.getBoundingClientRect(); };
  const zeilen = [...k.querySelectorAll(".mx-task, .mx-row")];
  return {
    graisses: new Set(texte.map((e) => getComputedStyle(e).fontWeight)).size,
    graissesZeile: Math.max(0, ...zeilen.map((z) => new Set([...z.querySelectorAll("*")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight)).size)),
    rand: Math.min(99, ...texte.map((e) => { const r = textBox(e); return Math.min(r.left - kb.left, kb.right - r.right); })),
    ueber: texte.filter((e) => { const r = e.getBoundingClientRect(); return r.right > kb.right + 0.5 || r.left < kb.left - 0.5; }).length,
    kontrastMin: Math.min(21, ...texte.map(kontrast)),
    // pour le message d'échec : l'élément le plus près du bord, le plus faible contraste, les graisses vues
    wo: (() => { const n = (e) => `${e.tagName.toLowerCase()}.${[...e.classList].join(".")}「${e.textContent.trim().slice(0, 24)}」`;
      const r = texte.map((e) => { const b = textBox(e); return [Math.min(b.left - kb.left, kb.right - b.right), n(e)]; }).sort((a, b) => a[0] - b[0])[0];
      const c = texte.map((e) => [kontrast(e), n(e), getComputedStyle(e).color, grund(e)]).sort((a, b) => a[0] - b[0])[0];
      return { rand: r, kontrast: c, graisses: [...new Set(texte.map((e) => getComputedStyle(e).fontWeight + " " + n(e).slice(0, 40)))].slice(0, 12) }; })(),
    leer: !!k.querySelector("[data-anker='mein-zwilling-ma.leer']"),
    held: !!document.querySelector(".modul-kopf, .modul-kopf-held"),
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
}, wurzel);

const ORTE = [["vor", ""], ["laeuft", ""], ["frei", ""], ["lage", "&lage=1"]];
describe("Mein digitaler Zwilling · app Mitarbeiter · porte visuelle", () => {
  for (const [m, extra] of ORTE) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    it(`① AN · ${m} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async () => {
      const page = await seite(`k=an&m=${m === "lage" ? "frei" : m}${extra}${dunkel ? "&dark=1" : ""}`, breite);
      const x = await messen(page, "[data-anker='mein-zwilling-ma']");
      const n = await page.evaluate(() => ({ karten: document.querySelectorAll("[data-anker='mein-zwilling-ma']").length,
        knoepfe: document.querySelectorAll("[data-anker='mein-zwilling-ma'] :is(button, a, input)").length, schluessel: Object.keys(window.__karte).length }));
      if (CAPTURES) {
        await page.screenshot({ path: `${CAPTURES}/heute-an-${m}-${breite}-${dunkel ? "dunkel" : "hell"}.png`, fullPage: true });
        await page.locator("[data-anker='mein-zwilling-ma']").screenshot({ path: `${CAPTURES}/karte-an-${m}-${breite}-${dunkel ? "dunkel" : "hell"}.png` });
      }
      await page.close();
      expect(n).toEqual({ karten: 1, knoepfe: 0, schluessel: 1378 });
      expect(x.scroll).toBeLessThanOrEqual(0);
      expect(x.held).toBe(false);
      expect(x.ueber).toBe(0);
      expect(x.rand, J(x.wo.rand)).toBeGreaterThanOrEqual(8);
      expect(x.graisses, J(x.wo.graisses)).toBeLessThanOrEqual(2);
      expect(x.kontrastMin, J(x.wo.kontrast)).toBeGreaterThanOrEqual(4.5);
      expect(x.leer).toBe(true);
    }, 180000);
  }
  for (const [m, extra] of ORTE) for (const breite of [390, 1280]) {
    it(`② AUS · ${m} · ${breite} : aucune trace, aucune feuille propre`, async () => {
      const page = await seite(`m=${m === "lage" ? "frei" : m}${extra}`, breite, false);
      await page.waitForTimeout(600);
      const r = await page.evaluate(() => ({ karte: !!document.querySelector("[data-anker^='mein-zwilling']"), stil: !!document.getElementById("ma-mein-zwilling-stil"),
        text: document.body.innerText.includes("Mein digitaler Zwilling"), schluessel: Object.keys(window.__karte).length }));
      if (CAPTURES && breite === 390) await page.screenshot({ path: `${CAPTURES}/heute-aus-${m}-${breite}-hell.png`, fullPage: true });
      await page.close();
      expect(r).toEqual({ karte: false, stil: false, text: false, schluessel: 1377 });
    }, 180000);
  }
});
