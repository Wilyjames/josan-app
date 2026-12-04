// ============================================================
//  NETZ · « Alles auf Stufe 3 außer Lohn und Geld » MESURÉ DANS CHROMIUM (M10-A3, 04.12, lot T14 ; clé netz:stufe3_vorschlag_1204).
//  Scène browser/stufe3-vorschlag.jsx : la vraie carte sous la vraie feuille, dépôts simulés. 390 / 1280 px × clair / sombre,
//  repliée → chargée → motif → simulée : aucun défilement horizontal, rien hors de la fenêtre, chaque bouton ≥ 44 × 44 px,
//  contraste AA ; 0 appel avant « Vorschlag laden », puis l'ordre lecture → verlauf → annonce ; Übernehmen seulement après.
//  Captures PNG dans STUFE3_CAPTURES si la variable est posée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/stufe3-vorschlag.html";
const CAPTURES = process.env.STUFE3_CAPTURES || "";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const messen = (sel = "[data-cockpit='was-waere']") => {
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

const pruefen = (fehler, name, m, breite) => {
  if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
  if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
  if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
  if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
};
const oeffnen = async (breite, dark) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: CAPTURES ? 2 : 1 });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
  return page;
};
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const knipsen = async (page, datei, sel) => {
  if (!CAPTURES) return;
  const e = await page.$(sel);
  await (e || page).screenshot({ path: path.join(CAPTURES, datei), ...(e ? {} : { fullPage: true }) });
};

const K = "[data-cockpit='stufe3-vorschlag']";
/** porte visuelle : les graisses des textes de la carte (au plus 2) */
const graisses = (sel) => [...new Set([...document.querySelector(sel).querySelectorAll("*")]
  .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1))
  .map((e) => getComputedStyle(e).fontWeight))].sort();
describe("NETZ · Stufe-3-Vorschlag — Chromium, 390/1280 × clair/sombre", () => {
  it("repliée, chargée, simulée : aucun débordement, cibles ≥ 44 px, contraste AA ; appels dans l'ordre, rien avant le clic", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const page = await oeffnen(breite, dark);
      await page.waitForSelector(`${K} [data-stufe3-geste='laden']`, { timeout: 90000 });
      await ruhig(page);
      const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
      let m = await page.evaluate(messen, K);
      pruefen(fehler, `${name} repliée`, m, breite);
      if (m.rufe.length) fehler.push(`${name}: appel avant le clic ${JSON.stringify(m.rufe)}`);
      await page.click(`${K} [data-stufe3-geste='laden']`);
      await page.waitForSelector(`${K} [data-stufe3='vorschlag']`);
      await ruhig(page);
      m = await page.evaluate(messen, K);
      pruefen(fehler, `${name} chargée`, m, breite);
      if (m.gemessen < 12) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      expect(m.text).not.toMatch(/undefined|null|NaN/); // ancien défaut « undefined → undefined » (FUSION.md §1)
      expect(m.text).toContain("4 Zeilen können auf Stufe 3 steigen.");
      expect(m.text).toContain("Lohn — bleibt auf Stufe 1, ein Mensch entscheidet");
      await page.fill(`${K} [data-stufe3='grund']`, "Entscheidung der Eigentümerin vom 04.12");
      await page.click(`${K} [data-stufe3-geste='simulieren']`);
      await page.waitForSelector(`${K} [data-stufe3='simulation']`);
      await ruhig(page);
      m = await page.evaluate(messen, K);
      pruefen(fehler, `${name} simulée`, m, breite);
      const g = await page.evaluate(graisses, K);
      if (g.length > 2) fehler.push(`${name}: ${g.length} graisses ${g.join(",")}`);
      expect(m.rufe).toEqual(["netz_stufe3_vorschlag", "netz_zwilling_verlauf", "netz_steuerung_simulation_melden"]);
      expect(await page.$eval(`${K} [data-stufe3-geste='uebernehmen']`, (b) => b.disabled)).toBe(false);
      await knipsen(page, `stufe3-vorschlag-${breite}-${dark === "1" ? "dunkel" : "hell"}.png`, K);
      const ganz = await page.evaluate(messen, "main");
      if (ganz.scroll > 0) fehler.push(`${name}: défilement horizontal de la page ${ganz.scroll}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
