// ============================================================
//  ZWILLING · LOT T10 « Apprendre complet » MESURÉ DANS CHROMIUM (M10, 04.12 ; clé zwilling:lernen_komplett_1204). Scène
//  browser/zwilling-lernen-komplett.jsx : le vrai onglet Abläufe, la vraie feuille, les clés du Cockpit, de la mesure, du lot L et
//  du lot T10 « an » ; l'Einstufung lue (simulée) rend quelques étapes « frei ». 390 / 1280 px × clair / sombre : aucun défilement
//  horizontal, rien hors de la fenêtre, chaque bouton de la carte ≥ 44 × 44 px (« Weitere anzeigen » compris), contraste AA de
//  chaque texte ; pagination ; un clic sur le réglage d'un goulot avec et sans l'écouteur du lot R : le brouillon / « nicht
//  verfügbar » ; AUCUN appel réseau au clic ni à la pagination. Captures dans $LERN_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/zwilling-lernen-komplett.html";
const BILDER = process.env.LERN_BILDER || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel = "[data-cockpit='lernen']") => {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  const alle = c ? [c, ...c.querySelectorAll("*")] : [];
  const rechts = Math.max(...alle.map((e) => e.getBoundingClientRect().right));
  const links = Math.min(...alle.map((e) => e.getBoundingClientRect().left));
  const klein = [...(c ? c.querySelectorAll("button") : [])].map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.slice(0, 30), w: r.width, h: r.height }; })
    .filter((b) => b.w < 44 || b.h < 44);
  const rgb = (s) => {
    let m = /rgba?\(([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; }
    m = /color\(srgb ([^)]+)\)/.exec(s);
    if (m) { const p = m[1].split(/[ /]+/).filter(Boolean).map(Number); return { r: p[0] * 255, g: p[1] * 255, b: p[2] * 255, a: p.length > 3 ? p[3] : 1 }; }
    return null;
  };
  const lum = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const fond = (e) => {
    const schichten = [];
    for (let x = e; x; x = x.parentElement) { const b = rgb(getComputedStyle(x).backgroundColor); if (b && b.a > 0) { schichten.push(b); if (b.a >= 1) break; } }
    if (!schichten.length || schichten[schichten.length - 1].a < 1) schichten.push(rgb(getComputedStyle(document.body).backgroundColor) || { r: 255, g: 255, b: 255, a: 1 });
    let o = schichten.pop();
    while (schichten.length) { const s = schichten.pop(); o = { r: s.r * s.a + o.r * (1 - s.a), g: s.g * s.a + o.g * (1 - s.a), b: s.b * s.a + o.b * (1 - s.a), a: 1 }; }
    return o;
  };
  const schwach = []; let gemessen = 0;
  for (const e of alle) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1)) continue;
    const st = getComputedStyle(e);
    if (st.visibility === "hidden" || st.display === "none") continue;
    const fg = rgb(st.color); const bg = fond(e);
    if (!fg || !bg) continue;
    const l1 = lum(fg); const l2 = lum(bg);
    const k = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    gemessen += 1;
    const btn = e.closest("button");
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, gemessen, text: c ? c.innerText : "", rufe: [...window.__rufe] };
};

describe("ZWILLING · Apprendre complet — Chromium, 390/1280 × clair/sombre", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA ; pagination ; clic : le brouillon / « nicht verfügbar », aucun appel", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) for (const hoerer of ["0", "1"]) {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}&hoerer=${hoerer}`, { timeout: 120000 });
      await page.waitForSelector("[data-lern-komplett] [data-lern-geste='eskalation']", { timeout: 90000 });   // l'Einstufung est lue
      const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"} ${hoerer === "1" ? "mit R" : "ohne R"}`;
      expect(await page.$("[data-lern-einstufung]"), name).toBeNull();
      const vorher = await page.evaluate(() => window.__rufe.length);
      const fristVor = await page.$$eval("[data-lern-zeile='frist']", (l) => l.length);
      await page.click("[data-lern-mehr='frist']");
      const fristNach = await page.$$eval("[data-lern-zeile='frist']", (l) => l.length);
      if (!(fristNach > fristVor)) fehler.push(`${name}: pagination ${fristVor} → ${fristNach}`);
      await page.click("[data-lern-geste='engpass']");
      await page.waitForSelector("[data-lern-meldung]");
      await page.mouse.move(0, 0);
      await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
      const m = await page.evaluate(messen);
      if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
      if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
      if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
      if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
      if (m.gemessen < 10) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      if (m.rufe.length !== vorher) fehler.push(`${name}: appel réseau au clic ${JSON.stringify(m.rufe.slice(vorher))}`);
      expect(m.text).toContain("Engpass Einsatzleitung (6 überfällig, meist 3 Werktage): Baustelle vorbereiten · 1. Verkehrsschilder bestellen — Frist verlängern 3 Werktage → 5 Werktage");
      expect(m.text).toContain("Nur Erinnerung: weiter nur bei Schritten");
      expect(m.text).not.toMatch(/einsatzleitung|pruefablauf|undefined|NaN/);
      const meldung = await page.$eval("[data-lern-meldung]", (e) => e.dataset.lernMeldung);
      const entwuerfe = await page.evaluate(() => window.__entwuerfe);
      if (hoerer === "1") {
        expect(meldung, name).toBe("geoeffnet");
        expect(entwuerfe, name).toEqual([{ art: "frist", ablaufId: "baustelle_vorbereiten", nr: 1, signal: null, wert: 5, quelle: "lernen",
          beleg: { median_wt: 5, n: 9, tage: 30, engpass: "einsatzleitung" }, alt: 3 }]);
      } else {
        expect(meldung, name).toBe("nicht_verfuegbar");
        expect(entwuerfe, name).toEqual([]);
      }
      if (BILDER) {
        await page.setViewportSize({ width: breite, height: 3200 });
        const karte = await page.$("[data-cockpit='lernen']");
        await karte.screenshot({ path: path.join(BILDER, `lernen-komplett-${breite}-${dark === "1" ? "dunkel" : "hell"}-${hoerer === "1" ? "mit-R" : "ohne-R"}.png`) });
      }
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
