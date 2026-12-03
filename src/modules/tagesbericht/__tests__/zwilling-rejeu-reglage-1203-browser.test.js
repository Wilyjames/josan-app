// ============================================================
//  ZWILLING · « Einstellung testen » MESURÉ DANS CHROMIUM (M10 03.12, lot R ; modèle : zwilling-was-waere-1203-browser.test.js).
//  Scène browser/netz-regel-test.jsx : le vrai onglet Abläufe, la vraie feuille, la clé zwilling:rejeu_reglage_1203 « an », Leitung.
//  390 / 1280 px × clair / sombre × (carte repliée, brouillon reçu + simulé, Träger simulé, chaîne d'escalade d'une étape) : aucun défilement horizontal, rien hors de
//  la fenêtre, chaque bouton de la carte ≥ 44 × 44 px, contraste AA ; Simulieren = AUCUN appel ; le brouillon fait défiler jusqu'à la
//  carte. Captures PNG : $REGEL_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-regel-test.html";
const BILDER = process.env.REGEL_BILDER || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel = "[data-cockpit='regel-test']") => {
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

describe("ZWILLING · Einstellung testen — Chromium, 390/1280 × clair/sombre", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, Simulieren sans appel, le brouillon se montre", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit='regel-test']", { timeout: 90000 });
      await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (BILDER) await (await page.$("[data-cockpit='regel-test']")).screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
        return m;
      };
      // ① repliée : aucune lecture du verlauf
      let m = await pruefen("zu");
      if (m.rufe.includes("netz_zwilling_verlauf") || m.rufe.includes("netz_reglage_versionen")) fehler.push(`${name}: lecture avant ouverture`);
      // ② un brouillon de L : la carte s'ouvre, se montre, se remplit ; Simulieren : aucun appel
      await page.evaluate(() => window.scrollTo(0, 0));
      const ok = await page.evaluate(() => window.__entwurf({ art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20, alt: 2, quelle: "lernen", beleg: { n: 6, median_wt: 9, tage: 28 } }));
      expect(ok).toBe(true);
      await page.waitForSelector("[data-regel-geste='simulieren']");
      await page.waitForFunction(() => { const r = document.querySelector("[data-cockpit='regel-test']").getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; });
      const vorher = await page.evaluate(() => window.__rufe.length);
      await page.click("[data-regel-geste='simulieren']");
      await page.waitForSelector("[data-regel-ergebnis='frist']");
      m = await pruefen("frist");
      if (m.rufe.length !== vorher) fehler.push(`${name}: appel au clic Simulieren ${JSON.stringify(m.rufe.slice(vorher))}`);
      expect(m.text).toContain("Verspätungen vermieden: 6");
      expect(m.text).toContain("Median gemessen: 9 Werktage");
      // ③ Träger à la main : la charge par fonction
      await page.click("[data-regel-geste='verwerfen']");
      const wahl = async (k, text) => { await page.click(`[data-regel-wahl='${k}']`); await page.getByRole("option", { name: text, exact: true }).click(); };
      await wahl("art", "Träger eines Schritts");
      await wahl("wert", "Disposition");
      const v2 = await page.evaluate(() => window.__rufe.length);
      await page.click("[data-regel-geste='simulieren']");
      await page.waitForSelector("[data-regel-ergebnis='traeger']");
      m = await pruefen("traeger");
      if (m.rufe.length !== v2) fehler.push(`${name}: appel au clic Simulieren (Träger)`);
      expect(m.text).toContain("Belastung je Funktion");
      // ④ la chaîne d'escalade d'une étape (lot L, noms seuls) : le geste « erinnern » de l'étape, paliers lus
      await page.click("[data-regel-geste='verwerfen']");
      await page.evaluate(() => window.__entwurf({ art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen",
        beleg: { n: 9, mit_frist: 9, im_soll: 3, anteil: 33, tage: 30 } }));
      await page.waitForSelector("[data-regel-kette]");
      const v3 = await page.evaluate(() => window.__rufe.length);
      await page.click("[data-regel-geste='simulieren']");
      await page.waitForSelector("[data-regel-ergebnis='eskalation']");
      m = await pruefen("kette");
      if (m.rufe.length !== v3) fehler.push(`${name}: appel au clic Simulieren (Kette)`);
      expect(m.text).toContain("Erinnern · Schritt 2 (Urlaubsantrag): Stufe 1 → 2");
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
