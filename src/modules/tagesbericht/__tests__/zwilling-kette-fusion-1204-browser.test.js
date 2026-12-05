// ============================================================
//  ZWILLING · T12 — LA CARTE « Ablauf und Kette: eine Zeile » MESURÉE DANS CHROMIUM (M10, 04.12 ; clé client
//  zwilling:kette_fusion_1204). Scène browser/kette-fusion.jsx?fall=laeuft|nichtgelesen : le vrai composant sous la vraie feuille.
//  390 / 1280 px × clair / sombre, repliée puis ouverte : aucun défilement horizontal, rien hors de la fenêtre, chaque bouton
//  ≥ 44 × 44 px, contraste AA ; UNE lecture du magasin des chaînes au clic, aucune requête hors 127.0.0.1 ; les textes attendus ;
//  aucun identifiant technique à l'écran ; magasin illisible → « nicht gelesen ».
//  Captures PNG (deviceScaleFactor 2) dans FUSION_CAPTURES si la variable est posée. (Outils de mesure : ceux du banc QV-2.)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/kette-fusion.html";
const CAPTURES = process.env.FUSION_CAPTURES || "";
const KARTE = "[data-cockpit='kette-fusion']";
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
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, schwach, gemessen, text: c ? c.innerText : "", lesungen: window.__lesungen };
};

const pruefen = (fehler, name, m, breite) => {
  if (m.scroll > 0) fehler.push(`${name}: défilement horizontal ${m.scroll}`);
  if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${name}: déborde (${m.links}…${m.rechts})`);
  if (m.klein.length) fehler.push(`${name}: cibles < 44 px ${JSON.stringify(m.klein)}`);
  if (m.schwach.length) fehler.push(`${name}: contraste ${m.schwach.join(" | ")}`);
};
const oeffnen = async (breite, dark, sicht) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: CAPTURES ? 2 : 1 });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?dark=${dark}&fall=${sicht}`, { timeout: 120000 });
  return page;
};
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const knipsen = async (page, datei, sel) => {
  if (!CAPTURES) return;
  const e = await page.$(sel);
  await (e || page).screenshot({ path: path.join(CAPTURES, datei), ...(e ? {} : { fullPage: true }) });
};

describe("ZWILLING T12 · « Ablauf und Kette: eine Zeile » — Chromium, 390/1280 × clair/sombre", () => {
  it("repliée puis ouverte : aucun débordement, cibles ≥ 44 px, contraste AA, UNE lecture au clic, textes attendus, aucun identifiant technique", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const page = await oeffnen(breite, dark, "laeuft");
      const fremd = [];
      page.on("request", (r) => { const u = new URL(r.url()); if (u.hostname !== "127.0.0.1" && u.protocol !== "data:") fremd.push(u.hostname); });
      await page.waitForSelector(`${KARTE} [data-fusion-geste='zeigen']`, { timeout: 90000 });
      await ruhig(page);
      const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
      let m = await page.evaluate(messen, KARTE);
      pruefen(fehler, `${name} repliée`, m, breite);
      expect(m.lesungen).toBe(0);
      expect(m.text).toContain("Ablauf und Kette: eine Zeile");
      await knipsen(page, `fusion-${breite}-${dark === "1" ? "dunkel" : "hell"}-zu.png`, KARTE);
      await page.click(`${KARTE} [data-fusion-geste='zeigen']`);
      await page.waitForSelector(`${KARTE} [data-fusion='ergebnis']`);
      await ruhig(page);
      m = await page.evaluate(messen, KARTE);
      pruefen(fehler, `${name} ouverte`, m, breite);
      if (m.gemessen < 40) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      expect(m.lesungen).toBe(1);
      expect(await page.$$eval(`${KARTE} [data-fusion-zeile]`, (xs) => xs.length)).toBe(8);
      for (const t of ["Neue Baustelle: vom Auftrag bis zum Start", "Kette führt aus", "Neue Baustelle aus dem Auftrag", "Die Zeile startet mit ihrer Kette.",
        "Ablauf der App ohne Ketten-Code: 19", "Lohn: nur der Name.", "Was gerade läuft",
        "Schritt 1: Die Kette hat diesen Schritt erledigt.", "Schritt 2: Offen in der Kette und im Ablauf: dieselbe Arbeit, zwei Glocken.",
        "Neueinstellung eines Mitarbeiters: Läuft ohne Kette der App"]) expect(m.text, `${name} « ${t} »`).toContain(t);
      // M40-V16 (décision M10 95, principe des décisions 65/79) : « Neuer Auftrag » était le code neuer_auftrag translittéré ; la chaîne porte
      // désormais le titre que l'app montre déjà (AUFGABEN_KETTE_TEXT). Même toContain ; AUS non concerné (carte non montée).
      for (const t of ["Tuev", "Fuehrerschein", "Material Qr", "Rueckgabe", "Ersatz Schichten", "Audit Probe"]) expect(m.text, `${name} « ${t} »`).not.toContain(t);
      expect(m.text).not.toMatch(/[a-z]_[a-z]|kette:|glocke:|\bS\d{2}\b|Stufe|A-2026|S-4711|undefined/);
      expect(await page.$$eval(`${KARTE} button`, (xs) => xs.map((b) => b.dataset.fusionGeste))).toEqual(["zu"]);
      const ganz = await page.evaluate(messen, "main");
      pruefen(fehler, `${name} (vue entière)`, ganz, breite);
      await knipsen(page, `fusion-${breite}-${dark === "1" ? "dunkel" : "hell"}-offen.png`, KARTE);
      await page.click(`${KARTE} [data-fusion-geste='zu']`);
      await page.waitForSelector(`${KARTE} [data-fusion-geste='zeigen']`);
      expect(fremd).toEqual([]);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);

  it("magasin des chaînes illisible : « nicht gelesen », jamais « en ordre » ; le catalogue reste dit", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) {
      const page = await oeffnen(breite, "0", "nichtgelesen");
      await page.waitForSelector(`${KARTE} [data-fusion-geste='zeigen']`, { timeout: 90000 });
      await page.click(`${KARTE} [data-fusion-geste='zeigen']`);
      await page.waitForSelector(`${KARTE} [data-fusion-nicht-gelesen]`);
      await ruhig(page);
      const m = await page.evaluate(messen, KARTE);
      pruefen(fehler, `${breite}px nicht gelesen`, m, breite);
      expect(m.text).toContain("Was gerade läuft: nicht gelesen");
      expect(m.text).not.toContain("stehen gleich");
      expect(await page.$$eval(`${KARTE} [data-fusion-zeile]`, (xs) => xs.length)).toBe(8);
      expect(await page.$$eval(`${KARTE} [data-fusion-befund]`, (xs) => xs.length)).toBe(0);
      await knipsen(page, `fusion-${breite}-hell-nicht-gelesen.png`, KARTE);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
