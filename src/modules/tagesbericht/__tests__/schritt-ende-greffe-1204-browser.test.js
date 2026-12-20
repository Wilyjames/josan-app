// ============================================================
//  M40-T1G (04.12) — lot T1-greffe, PORTE VISUELLE dans Chromium. Scène browser/schritt-ende-greffe.jsx : le VRAI « Meine
//  Ablauf-Schritte » sous la vraie feuille, dans `.app-bg`, clés de prod. 390 / 1280 px × clair / sombre :
//  AUS (clé absente) : aucun bloc « Vom Netz gestartete Schritte », aucun appel netz_schritt_ende_* (l'écran d'hier) ;
//  AN : le bloc sous mes étapes, libellés D9 (nom du Stamm ; sans nom : l'identifiant tel quel), « Erledigt » ≥ 44 × 44 px,
//  un clic ferme l'étape (un seul appel netz_schritt_erledigt, la liste relue) ; lecture manquée → « Nicht gelesen. » ;
//  refus → le refus en mots. Aucun défilement horizontal, rien hors de la fenêtre, contraste AA.
//  Captures PNG (deviceScaleFactor 2) dans T1G_CAPTURES si la variable est posée. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/schritt-ende-greffe.html";
const CAPTURES = process.env.T1G_CAPTURES || "";
const BLOCK = "[data-anker='tagesbericht.netz.schritt_ende']";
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
const oeffnen = async (breite, dark, an, fall) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: CAPTURES ? 2 : 1 });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?dark=${dark}&an=${an}&fall=${fall}`, { timeout: 120000 });
  await page.waitForSelector("[data-geste='erledigt']", { timeout: 90000 });
  return page;
};
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const knipsen = async (page, datei) => { if (CAPTURES) await page.screenshot({ path: path.join(CAPTURES, datei), fullPage: true }); };
const FORMEN = [[390, "0"], [390, "1"], [1280, "0"], [1280, "1"]];
const nom = (b, d) => `${b}-${d === "1" ? "dunkel" : "hell"}`;

describe("T1-greffe · « Vom Netz gestartete Schritte » — Chromium, 390/1280 × clair/sombre, sous .app-bg, clés de prod", () => {
  it("AUS : l'écran d'hier — aucun bloc, aucun appel netz_schritt_ende_*", async () => {
    const fehler = [];
    for (const [breite, dark] of FORMEN) {
      const page = await oeffnen(breite, dark, "0", "liste");
      await ruhig(page);
      expect(await page.$(BLOCK)).toBeNull();
      const m = await page.evaluate(messen, "main");
      pruefen(fehler, `AUS ${nom(breite, dark)}`, m, breite);
      expect(m.rufe).toEqual([]);
      await knipsen(page, `aus-${nom(breite, dark)}.png`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);

  it("AN : le bloc, libellés D9, « Erledigt » ferme l'étape (un appel, liste relue) ; ≥ 44 px, AA, pas de débordement", async () => {
    const fehler = [];
    for (const [breite, dark] of FORMEN) {
      const page = await oeffnen(breite, dark, "1", "liste");
      await page.waitForSelector(`${BLOCK} [data-geste='netz-erledigt']`);
      await ruhig(page);
      const name = `AN ${nom(breite, dark)}`;
      let m = await page.evaluate(messen, BLOCK);
      pruefen(fehler, name, m, breite);
      pruefen(fehler, `${name} (vue entière)`, await page.evaluate(messen, "main"), breite);
      if (m.gemessen < 6) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      expect(m.text).toContain("Vom Netz gestartete Schritte");
      expect(m.text).toContain("Arbeitsunfall · Schritt 2 von 3");
      expect(m.text).toContain("Unfallmeldung an die BG");
      expect(m.text).toContain("Frist: 07.12.2026");
      expect(m.text).toContain("fahrgemeinschaft_ausfall · Schritt 3 von 3");   // D9 : sans nom, l'identifiant tel quel
      expect(await page.$$eval(`${BLOCK} [data-geste='netz-erledigt']`, (xs) => xs.length)).toBe(2);
      const ordre = await page.$$eval("main section", (xs) => xs.map((x) => x.dataset.anker));
      expect(ordre).toEqual(["tagesbericht.ablauf.meine", "tagesbericht.netz.schritt_ende"]);
      await knipsen(page, `an-${nom(breite, dark)}.png`);
      await page.click(`${BLOCK} [data-vorgang='00000000-0000-4000-8000-00000000a002'] [data-geste='netz-erledigt']`);
      await page.waitForFunction(() => document.querySelectorAll("[data-geste='netz-erledigt']").length === 1);
      await ruhig(page);
      m = await page.evaluate(messen, BLOCK);
      pruefen(fehler, `${name} nach Erledigt`, m, breite);
      expect(m.text).toContain("Als erledigt eingetragen.");
      expect(m.text).not.toContain("fahrgemeinschaft_ausfall");
      expect(m.rufe.filter((n) => n === "netz_schritt_erledigt")).toHaveLength(1);
      expect(m.rufe.filter((n) => n === "netz_schritt_ende_meine")).toHaveLength(2);
      await knipsen(page, `an-erledigt-${nom(breite, dark)}.png`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);

  it("AN : lecture manquée → « Nicht gelesen. » ; refus → en mots, l'étape reste", async () => {
    const fehler = [];
    for (const [breite, dark] of FORMEN) {
      let page = await oeffnen(breite, dark, "1", "nicht");
      await page.waitForSelector(`${BLOCK} [data-schritt-ende='nicht-gelesen']`);
      await ruhig(page);
      let m = await page.evaluate(messen, BLOCK);
      pruefen(fehler, `nicht ${nom(breite, dark)}`, m, breite);
      expect(m.text).toContain("Nicht gelesen.");
      expect(await page.$(`${BLOCK} button`)).toBeNull();
      await knipsen(page, `an-nicht-gelesen-${nom(breite, dark)}.png`);
      await page.close();
      page = await oeffnen(breite, dark, "1", "refus");
      await page.waitForSelector(`${BLOCK} [data-geste='netz-erledigt']`);
      await page.click(`${BLOCK} [data-geste='netz-erledigt']`);
      await page.waitForSelector(`${BLOCK} [role='alert']`);
      await ruhig(page);
      m = await page.evaluate(messen, BLOCK);
      pruefen(fehler, `refus ${nom(breite, dark)}`, m, breite);
      expect(m.text).toContain("Nicht erledigt — nur wer den Schritt trägt, oder die Geschäftsführung.");
      expect(await page.$$eval(`${BLOCK} [data-geste='netz-erledigt']`, (xs) => xs.length)).toBe(2);
      await knipsen(page, `an-refus-${nom(breite, dark)}.png`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
