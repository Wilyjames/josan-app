// ============================================================
//  HOTFIX 07.12.2026 (M3 · HF-PW) — Disposition › Baustellen-Postfach, téléphone (~412 px, prod bdf5f78bde) : la valeur
//  longue du sélecteur « 🗂 Baustelle » (JosanWahl) SORT DE SA CASE — 1re ligne sur l'étiquette, case vide, la fin sous
//  le cadre. Scène : browser/postfach-wahl.html (VRAI BaustellenPostfach, VRAIE feuille, cadre de App, données INVENTÉES,
//  aucun réseau).
//  CAUSE MESURÉE : basis.js (≤ 620 px) fait passer .jw-wert à la ligne (white-space:normal, overflow:visible), mais
//  postfachTelefon.js (≤ 480 px) fige l'enveloppe `.jw.inp` à height:44px ET line-height:44px. Chaque ligne fait donc
//  44 px, l'enveloppe et son bouton restent à 44 px, et le texte (88 px pour 2 lignes) déborde centré, en haut sur
//  l'étiquette et en bas sous le cadre.
//  Mesuré à 390 / 412 px (clair, sombre) : chaque ligne de texte de .jw-wert est DANS le cadre de .jw-knopf, la valeur
//  passe bien à la ligne (≥ 2 lignes, pas de « … »), l'interligne est normal (< 1,6 × la police), le cadre ne chevauche
//  pas l'étiquette. À 1280 px : une ligne, 44 px, inchangé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/dateien/__tests__/browser/postfach-wahl.html";
let server, browser, basis;
const fremd = [];
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { await browser?.close(); await server?.close(); });

const MESSEN = () => {
  const r = (e) => e.getBoundingClientRect();
  const jw = document.querySelector(".rf-dispo-postfach .plan-toolbar .jw");
  const k = jw.querySelector(".jw-knopf"), v = jw.querySelector(".jw-wert"), lbl = jw.closest("label");
  const tx = document.createRange(); tx.selectNodeContents(v);
  const zeilen = [...tx.getClientRects()].filter((b) => b.height > 0).map((b) => ({ top: b.top, bottom: b.bottom }));
  const et = document.createRange(); et.selectNodeContents(lbl.firstChild);
  const etikett = [...et.getClientRects()].reduce((m, b) => Math.max(m, b.bottom), -Infinity);
  const kb = r(k), vs = getComputedStyle(v);
  return { text: v.textContent, knopf: { top: kb.top, bottom: kb.bottom, h: kb.height }, zeilen, etikett,
    lh: parseFloat(vs.lineHeight) || 0, fs: parseFloat(vs.fontSize), ellipse: v.scrollWidth > v.clientWidth + 1 && vs.textOverflow === "ellipsis",
    jwH: r(jw).height, quer: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};

describe("HF-PW · le sélecteur « Baustelle » du Postfach garde sa valeur dans sa case (390 / 412 / 1280, clair / sombre)", () => {
  for (const width of [390, 412, 1280]) for (const theme of ["light", "dark"]) {
    it(`${width} px · ${theme}`, async () => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
      await page.route("**/*", (q) => { const u = new URL(q.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return q.continue(); fremd.push(u.href); return q.abort(); });
      await page.goto(`${basis}${SEITE}?theme=${theme}`);
      await page.waitForSelector(".rf-dispo-postfach .plan-toolbar .jw-knopf", { timeout: 90000 });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      const m = await page.evaluate(MESSEN);
      await page.close();
      const info = JSON.stringify(m);
      expect(fehler).toEqual([]);
      expect(m.text, "la valeur longue est celle de la scène").toMatch(/Friedrichshall.*KW 50.*Infrago/);
      expect(m.zeilen.length, info).toBeGreaterThan(0);
      for (const z of m.zeilen) {
        expect(z.top, "une ligne sort PAR LE HAUT du cadre · " + info).toBeGreaterThanOrEqual(m.knopf.top);
        expect(z.bottom, "une ligne sort PAR LE BAS du cadre · " + info).toBeLessThanOrEqual(m.knopf.bottom);
      }
      expect(m.knopf.top, "le cadre chevauche l'étiquette « Baustelle » · " + info).toBeGreaterThanOrEqual(m.etikett);
      expect(m.lh, "interligne normal · " + info).toBeLessThan(1.6 * m.fs);
      expect(m.knopf.h, "cible ≥ 44 px").toBeGreaterThanOrEqual(43.5);
      expect(m.quer, "aucun débordement horizontal").toBe(0);
      if (width < 620) {
        expect(m.zeilen.length, "au téléphone la valeur passe à la ligne (toute la valeur, basis.js) · " + info).toBeGreaterThanOrEqual(2);
        expect(m.ellipse, "pas de « … » au téléphone").toBe(false);
        expect(m.knopf.h, "la case grandit avec sa valeur · " + info).toBeGreaterThan(44);
      } else {
        expect(m.zeilen.length, "bureau : une ligne · " + info).toBe(1);
        expect(Math.round(m.knopf.h), "bureau : 44 px, inchangé").toBe(44);
      }
      expect(fremd).toEqual([]);
    }, 240000);
  }
});

// Relecture M3 (07.12) — NON-RÉGRESSION, pas un rouge : la valeur COURTE (une ligne) du même sélecteur, et les autres
// JosanWahl .jw.inp de l'écran (panneau « Dokument hinzufügen » : Baustelle (Name) l.~555, A-Nummer, …), rendus avec
// updateWeek câblé. Mesuré AVANT le correctif sur bdf5f78bde : 44 px, texte à 12 / 13 px du haut / du bas — déjà
// juste, ce cas ne peut donc pas être rouge avant ; il garde que le correctif ne les rapetisse ni ne les décentre.
const KNOEPFE = () => [...document.querySelectorAll("[data-anker=postfach] .jw.inp")].filter((j) => j.getBoundingClientRect().height > 0).map((j) => {
  const k = j.querySelector(".jw-knopf"), v = j.querySelector(".jw-wert"), kb = k.getBoundingClientRect();
  const rg = document.createRange(); rg.selectNodeContents(v); const z = [...rg.getClientRects()].filter((b) => b.height > 0);
  const top = Math.min(...z.map((b) => b.top)), bot = Math.max(...z.map((b) => b.bottom));
  return { lbl: ((j.closest("label") || {}).textContent || j.className).trim().slice(0, 24), h: kb.height, zeilen: z.length, oben: top - kb.top, unten: kb.bottom - bot };
});
describe("HF-PW · valeur courte et autres sélecteurs de l'écran : ≥ 44 px, texte centré (390 / 412, clair / sombre)", () => {
  for (const width of [390, 412]) for (const theme of ["light", "dark"]) {
    it(`${width} px · ${theme}`, async () => {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const fehler = []; page.on("pageerror", (e) => fehler.push(String(e)));
      await page.route("**/*", (q) => { const u = new URL(q.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return q.continue(); fremd.push(u.href); return q.abort(); });
      await page.goto(`${basis}${SEITE}?theme=${theme}&kurz=1&schreiben=1`);
      await page.waitForSelector(".rf-dispo-postfach .plan-toolbar .jw-knopf", { timeout: 90000 });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      const m = await page.evaluate(KNOEPFE);
      await page.close();
      expect(fehler).toEqual([]);
      expect(m.length, "le sélecteur « Baustelle » + ceux du panneau d'ajout").toBeGreaterThanOrEqual(3);
      expect(m.map((x) => x.lbl).join(" | ")).toMatch(/Baustelle \(Name\)/);
      for (const x of m) {
        const info = JSON.stringify(x);
        expect(x.zeilen, "une ligne · " + info).toBe(1);
        expect(x.h, "cible ≥ 44 px · " + info).toBeGreaterThanOrEqual(43.5);
        expect(Math.abs(x.oben - x.unten), "texte centré (écart ≤ 2 px) · " + info).toBeLessThanOrEqual(2);
      }
      expect(fremd).toEqual([]);
    }, 240000);
  }
});
