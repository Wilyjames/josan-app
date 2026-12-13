// ============================================================
//  Z1 HOTFIX 2 (13.12) — « Was bei dir liegt » et l'onglet « Träger » MESURÉS dans Chromium (scène browser/hotfix-profil-1213.jsx).
//  AVANT (la prod : catalogue d'hier, écran Fokus) et APRÈS (fix:nur_hauptprofil_1213 + zwilling:fokus_premium_1213),
//  390, 1440, 1920 et 2560 px (moniteur 21:9 du bureau), 1080 px de haut, clair et sombre : aucun débord horizontal ; contraste ≥ 4.5 de tout texte APRÈS ; APRÈS, aucune rangée
//  à trous (toutes les lignes d'un groupe ont la même largeur, rien à droite) ; le compte master ne voit plus les étapes
//  Fuhrpark / Lohn / Verwaltung / Projekt-Controlling. HF2_CAPTURES=<dossier> : les captures (aucune n'est commitée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/hotfix-profil-1213.html";
const CAPTURES = process.env.HF2_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function messen(query, breite, name, wurzelSel = "[data-anker='mein-zwilling']") {
  const page = await browser.newPage({ viewport: { width: breite, height: 1080 } });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector(wurzelSel + " h2", { timeout: 90000 });
  await page.waitForTimeout(700);
  const m = await page.evaluate((sel) => {
    const lum = (c) => { const x = c.match(/[\d.]+/g); if (!x) return null; const [r, g, b] = x.slice(0, 3).map((v) => { const w = +v / 255; return w <= 0.03928 ? w / 12.92 : ((w + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const grund = (el) => { let e = el; while (e) { const b = getComputedStyle(e).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; e = e.parentElement; } return document.documentElement.dataset.theme === "dark" ? "rgb(20, 24, 32)" : "rgb(255, 255, 255)"; };
    const kontrast = (el) => { const a = lum(getComputedStyle(el).color), b = lum(grund(el)); if (a == null || b == null) return 21; const [h, d] = a > b ? [a, b] : [b, a]; return (h + 0.05) / (d + 0.05); };
    const wurzel = document.querySelector(sel);
    const texte = [...wurzel.querySelectorAll("*")].filter((e) => e.offsetParent !== null && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()));
    const schwach = texte.map((e) => ({ t: e.textContent.trim().slice(0, 40), k: Math.round(kontrast(e) * 100) / 100 })).filter((x) => x.k < 4.5);
    const raster = [...document.querySelectorAll(".tb-wbl-raster")].map((r) => { const b = r.getBoundingClientRect(); return [...r.children].map((c) => { const k = c.getBoundingClientRect(); return { l: Math.round(k.left - b.left), r: Math.round(b.right - k.right) }; }); });
    return { debord: document.documentElement.scrollWidth - window.innerWidth, schwach, text: wurzel.innerText, raster,
      premium: !!document.querySelector("[data-premium='ja']") };
  }, wurzelSel);
  if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, `${name}.png`), fullPage: true });
  await page.close();
  return m;
}

const FREMD = ["Panne, Schaden oder Unfall", "Fahrzeug nehmen", "Monatsabschluss Stunden und Lohn", "Krankmeldung oder Absage", "Projekt-Controlling"];

describe("« Was bei dir liegt » : avant / après, 390 / 1440 / 1920 / 2560, clair / sombre", () => {
  for (const p of ["master", "material", "leer"]) for (const breite of [390, 1440, 1920, 2560]) for (const dark of ["0", "1"]) {
    const tag = `${p}-${breite}-${dark === "1" ? "dunkel" : "hell"}`;
    it(tag, async () => {
      const vor = await messen(`p=${p}&dark=${dark}`, breite, `vorher-${tag}`);
      const nach = await messen(`p=${p}&dark=${dark}&an=1`, breite, `nachher-${tag}`);
      expect(vor.debord, tag).toBeLessThanOrEqual(0);
      expect(nach.debord, tag).toBeLessThanOrEqual(0);
      expect(nach.schwach, tag).toEqual([]);
      expect(nach.premium).toBe(true);
      // aucune rangée à trous : chaque ligne occupe toute la largeur de son groupe
      for (const r of nach.raster) for (const k of r) { expect(k.l, tag).toBe(0); expect(k.r, tag).toBe(0); }
      if (p === "master") {
        for (const t of FREMD) { expect(vor.text, tag).toContain(t); expect(nach.text, tag).not.toContain(t); }
        expect(nach.text).toContain("Deine Funktion: Administration");
      }
      if (p === "material") { expect(nach.text).toContain("Dein Profil: Fuhrpark"); expect(nach.text).toContain("In Vertretung für Materialwirtschaft"); }
      if (p === "leer") expect(nach.text).toContain("Alles erledigt");
    }, 120000);
  }
});

describe("l onglet « Träger » : 390 / 1440 / 1920 / 2560, clair / sombre", () => {
  for (const breite of [390, 1440, 1920, 2560]) for (const dark of ["0", "1"]) {
    const tag = `traeger-${breite}-${dark === "1" ? "dunkel" : "hell"}`;
    it(tag, async () => {
      const m = await messen(`s=traeger&an=1&dark=${dark}`, breite, tag, "[data-anker='zwilling.verteilung']");
      expect(m.debord, tag).toBeLessThanOrEqual(0);
      expect(m.schwach, tag).toEqual([]);
      expect(m.text).toContain("1 Profil ohne Hauptträger:");
      expect(m.text).toContain("Von der Inhaberin gewählt");
    }, 120000);
  }
});
