// ============================================================
//  ZWILLING · « Was wäre » COMPLET (lot T9, M10 04.12) MESURÉ DANS CHROMIUM. Scène browser/netz-cockpit.jsx?ww=1&t9=1 : le vrai
//  onglet Abläufe, la vraie feuille, les clés zwilling:was_waere_1203 et zwilling:was_waere_komplett_1204 « an ».
//  390 / 1280 px × clair / sombre × les quatre scénarios lancés (durées déclarées, puis mesurées) : aucun défilement horizontal,
//  rien hors de la fenêtre, chaque bouton de la carte ≥ 44 × 44 px, contraste AA de chaque texte ; au clic, UNE seule lecture
//  (netz_zwilling_verlauf, au premier « Jemand fällt aus ») et aucune autre — aucune écriture.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/netz-cockpit.html";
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

describe("ZWILLING · Was wäre komplett — Chromium, 390/1280 × clair/sombre × 4 scénarios × 2 durées", () => {
  it("aucun débordement, cibles ≥ 44 px, contraste AA, une seule lecture (le verlauf), aucune écriture", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}&was=zu&ww=1&t9=1`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit='was-waere']", { timeout: 90000 });
      await page.waitForFunction(() => document.querySelectorAll("[data-cockpit-karte='laufen']").length === 2);
      await page.waitForSelector("[data-cockpit='messung']");
      const vorher = await page.evaluate(() => window.__rufe.length);
      const szen = await page.$$eval("[data-wasw-szenario]", (b) => b.map((x) => x.dataset.waswSzenario));
      expect(szen).toEqual(["ausfall", "ereignis", "kombi", "mehr"]);
      for (const dauer of ["frist", "gemessen"]) for (const art of ["ausfall", "ereignis", "kombi", "mehr"]) {
        await page.click(`[data-wasw-szenario='${art}']`);
        if (art === "mehr") {
          await page.click("[data-wasw-feld='ablauf']");
          await page.click("[role='option'][data-wert='neue_baustelle']");
        }
        if (dauer === "gemessen") {
          await page.click("[data-wasw-feld='dauer']");
          await page.click("[role='option'][data-wert='gemessen']");
        }
        const gesperrt = await page.$eval("[data-wasw-geste='rechnen']", (b) => b.disabled);
        if (gesperrt) fehler.push(`${art}: bouton gris`);
        else { await page.click("[data-wasw-geste='rechnen']"); await page.waitForSelector(`[data-wasw-ergebnis='${art}']`); }
        await page.mouse.move(0, 0);
        await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running"));
        const m = await page.evaluate(messen);
        const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"} ${art} ${dauer}`;
        if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
        if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
        if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
        if (m.gemessen < 8) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
        const neu = m.rufe.slice(vorher);
        if (neu.some((n) => n !== "netz_zwilling_verlauf") || neu.length > 1) fehler.push(`${name}: appels au clic ${JSON.stringify(neu)}`);
        const soll = (ok, was) => { if (!ok) fehler.push(`${name}: texte attendu ${was}`); };
        if (art === "ausfall") soll(m.text.includes("vom Netz verfolgt"), "« vom Netz verfolgt »");
        if (art === "mehr") soll(m.text.includes("Plan zeichnen (Sicherungsplan) — blockiert") && m.text.includes("wartet auf einen blockierten Schritt"), "« Sicherungsplan blockiert, Schritt wartet »");
        if (art === "kombi") soll(/passiert und .* fehlt/.test(m.text), "« passiert und … fehlt »");
        if (dauer === "gemessen" && art === "mehr") soll(m.text.includes("wie gemessen (Median, ab 5 Fällen)"), "« wie gemessen »");
        if (dauer === "frist") soll(m.text.includes("jeder Schritt so lange wie seine Frist"), "« so lange wie seine Frist »");
      }
      expect(await page.evaluate(() => window.__rufe.filter((n) => n === "netz_zwilling_verlauf").length)).toBe(1);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 900000);
});
