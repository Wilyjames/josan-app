// ============================================================
//  M3-P3 (07.12) — « Profil-Verteilung (v2) » MESURÉE DANS CHROMIUM (même méthode que la Verteilung T16).
//  Scène browser/profil-verteilung.jsx : la vraie carte sous la vraie feuille, la proposition versionnée, client simulé.
//  390 / 1280 px × clair / sombre × (repliée, lue, lue + Ablauf et « Nicht anwendbar » ouverts, übernommen, zurückgenommen) :
//  aucun défilement horizontal, rien hors de la fenêtre, chaque bouton ≥ 44 × 44 px, contraste AA, au plus 2 graisses.
//  Appels : repliée 0 ; « Vorschlag lesen » 1 ; « Übernehmen » 1 écriture + 1 relecture ; « Zurücknehmen » 1 + 1.
//  Captures PNG : $P3_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/profil-verteilung.html";
const BILDER = process.env.P3_BILDER || "";
const SEL = "[data-cockpit='profil-verteilung']";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel) => {
  const d = document.documentElement;
  const c = document.querySelector(sel);
  const alle = c ? [c, ...c.querySelectorAll("*")].filter((e) => e.getClientRects().length) : [];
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
    const k = (Math.max(lum(fg), lum(bg)) + 0.05) / (Math.min(lum(fg), lum(bg)) + 0.05);
    const px = parseFloat(st.fontSize); const fett = Number(st.fontWeight) >= 700;
    const soll = px >= 24 || (fett && px >= 18.66) ? 3 : 4.5;
    gemessen += 1;
    const btn = e.closest("button");
    if (k < soll && !(btn && btn.disabled)) schwach.push(`${e.textContent.trim().slice(0, 40)} ${k.toFixed(2)}<${soll}`);
  }
  const gewichte = [...new Set(alle.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight))].sort();
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, gemessen, gewichte, text: c ? c.innerText : "", rufe: [...window.__rufe] };
};

describe("Profil-Verteilung (v2) — Chromium, 390/1280 × clair/sombre", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, appels comptés", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      const jsFehler = [];
      page.on("pageerror", (e) => jsFehler.push(String(e)));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
      await page.waitForSelector(SEL, { timeout: 90000 });
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen, SEL);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${n}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${n}: contraste ${m.schwach.join(" | ")}`);
        if (m.gemessen < 3) fehler.push(`${n}: rien mesuré`);
        if (m.gewichte.length > 2) fehler.push(`${n}: ${m.gewichte.length} graisses ${m.gewichte.join("/")}`);
        if (BILDER) await (await page.$(SEL)).screenshot({ path: path.join(BILDER, `${name}-${schritt}.png`) });
        return m;
      };
      let m = await pruefen("1-zu");
      if (m.rufe.length) fehler.push(`${name}: appel avant « Vorschlag lesen » ${JSON.stringify(m.rufe)}`);
      await page.click("[data-profil-verteilung-geste='lesen']"); await page.waitForSelector("[data-profil-verteilung='liste']");
      m = await pruefen("2-gelesen");
      if (JSON.stringify(m.rufe) !== JSON.stringify(["netz_profil_verteilung_lesen"])) fehler.push(`${name}: lecture ${JSON.stringify(m.rufe)}`);
      expect(await page.locator("[data-profil-verteilung-ablauf]").count()).toBe(53);
      await page.evaluate(() => { for (const s of ["urlaub_antrag", "neueinstellung"]) document.querySelector(`[data-profil-verteilung-ablauf='${s}']`).open = true;
        document.querySelector("[data-profil-verteilung='nicht-anwendbar']").open = true; });
      await pruefen("3-offen");
      expect(await page.locator("[data-profil-verteilung-zeile='schritt:austritt#7'] [data-profil-verteilung-bleibt]").innerText()).toContain("Lohn");
      await page.click("[data-profil-verteilung-geste='uebernehmen']"); await page.waitForSelector("[data-profil-verteilung-geste='zurueck']");
      m = await pruefen("4-uebernommen");
      if (JSON.stringify(m.rufe) !== JSON.stringify(["netz_profil_verteilung_lesen", "netz_profil_verteilung_uebernehmen", "netz_profil_verteilung_lesen"])) fehler.push(`${name}: écriture ${JSON.stringify(m.rufe)}`);
      expect(m.text).toContain("Übernommen (Version 1)");
      expect(await page.locator("[data-profil-verteilung-geste='uebernehmen']").isDisabled()).toBe(true);
      await page.click("[data-profil-verteilung-geste='zurueck']"); await page.waitForSelector("[data-profil-verteilung-version='2']");
      m = await pruefen("5-zurueckgenommen");
      expect(m.rufe.length).toBe(5);
      expect(m.text).toContain("Zurückgenommen");
      if (jsFehler.length) fehler.push(`${name}: ${jsFehler.join(" | ")}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 300000);
});
