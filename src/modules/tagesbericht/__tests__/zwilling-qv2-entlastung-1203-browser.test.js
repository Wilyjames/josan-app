// ============================================================
//  ZWILLING · QV-2 « Mein Teil des Netzes » + « Entlastung Einsatzleitung » MESURÉS DANS CHROMIUM (M10, 03.12 ; clé client
//  zwilling:qv2_entlastung_1203). Scène browser/qv2.jsx?sicht=el|abteilung|entlastung : les vrais composants sous la vraie feuille.
//  390 / 1280 px × clair / sombre : aucun défilement horizontal, rien hors de la fenêtre, chaque bouton ≥ 44 × 44 px, contraste AA ;
//  QV-2 : AUCUN bouton dans « Mein Teil des Netzes » ; Entlastung : « Durchspielen » sans appel réseau (la mesure du Cockpit),
//  « Simulieren und entscheiden » sans lot R → « Simulieren ist nicht verfügbar. », aucun appel.
//  Captures PNG (deviceScaleFactor 2) dans QV2_CAPTURES si la variable est posée.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/qv2.html";
const CAPTURES = process.env.QV2_CAPTURES || "";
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
const oeffnen = async (breite, dark, sicht) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, deviceScaleFactor: CAPTURES ? 2 : 1 });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?dark=${dark}&sicht=${sicht}`, { timeout: 120000 });
  return page;
};
const ruhig = async (page) => { await page.mouse.move(0, 0); await page.waitForFunction(() => document.getAnimations().every((x) => x.playState !== "running")); };
const knipsen = async (page, datei, sel) => {
  if (!CAPTURES) return;
  const e = await page.$(sel);
  await (e || page).screenshot({ path: path.join(CAPTURES, datei), ...(e ? {} : { fullPage: true }) });
};

describe("ZWILLING QV-2 · « Mein Teil des Netzes » — Chromium, EL et Abteilung, 390/1280 × clair/sombre", () => {
  it("aucun débordement, aucun bouton, contraste AA ; les étapes d'hier (EL) gardent leurs cibles ≥ 44 px", async () => {
    const fehler = [];
    for (const sicht of ["el", "abteilung"]) for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const page = await oeffnen(breite, dark, sicht);
      await page.waitForSelector("[data-anker='tagesbericht.netz.qv'] [data-qv='status']", { timeout: 90000 });
      if (sicht === "el") await page.waitForSelector("[data-geste='erledigt']");
      await ruhig(page);
      const name = `${sicht} ${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
      const m = await page.evaluate(messen, "[data-anker='tagesbericht.netz.qv']");
      pruefen(fehler, name, m, breite);
      if (m.gemessen < 8) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      const knoepfe = await page.$$eval("[data-anker='tagesbericht.netz.qv'] button, [data-anker='tagesbericht.netz.qv'] a, [data-anker='tagesbericht.netz.qv'] input", (xs) => xs.length);
      if (knoepfe) fehler.push(`${name}: ${knoepfe} élément(s) d'action dans la lecture`);
      const ganz = await page.evaluate(messen, "main");
      pruefen(fehler, `${name} (vue entière)`, ganz, breite);
      expect(m.text).toContain("In deinem Teil des Netzes laufen 4 Abläufe: 2 laufen gut, 1 verspätet, 1 blockiert.");
      expect([...new Set(m.rufe)].sort()).toEqual(["netz_leitstand", "tagesbericht_stamm_lesen"]);
      expect(m.rufe.filter((n) => n === "netz_leitstand")).toHaveLength(1);
      await knipsen(page, `qv2-${sicht}-${breite}-${dark === "1" ? "dunkel" : "hell"}.png`, "main");
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});

describe("ZWILLING · « Entlastung Einsatzleitung » — Chromium, Cockpit Leitung, 390/1280 × clair/sombre", () => {
  it("repliée puis durchgespielt puis « entscheiden » : aucun débordement, cibles ≥ 44 px, contraste AA, aucun appel réseau au clic", async () => {
    const fehler = [];
    for (const breite of [390, 1280]) for (const dark of ["0", "1"]) {
      const page = await oeffnen(breite, dark, "entlastung");
      await page.waitForSelector("[data-cockpit='entlastung'] [data-entlastung-geste='rechnen']", { timeout: 90000 });
      await page.waitForFunction(() => window.__rufe.includes("netz_messung"));
      await ruhig(page);
      const name = `${breite}px ${dark === "1" ? "dunkel" : "hell"}`;
      let m = await page.evaluate(messen, "[data-cockpit='entlastung']");
      pruefen(fehler, `${name} repliée`, m, breite);
      const vorher = m.rufe.length;
      await page.click("[data-entlastung-geste='rechnen']");
      await page.waitForSelector("[data-entlastung='liste']");
      await ruhig(page);
      m = await page.evaluate(messen, "[data-cockpit='entlastung']");
      pruefen(fehler, `${name} durchgespielt`, m, breite);
      if (m.gemessen < 12) fehler.push(`${name}: trop peu de textes mesurés (${m.gemessen})`);
      expect(m.text).toContain("Von 38 Schritten der Einsatzleitung könnten 17 an Sicherung oder Fuhrpark-Übergabe gehen.");
      expect(m.text).toContain("7 Mal in 30 Tagen, meist 2 Werktage (Fuhrpark-Übergabe: meist 1 Werktag)");
      await knipsen(page, `entlastung-${breite}-${dark === "1" ? "dunkel" : "hell"}.png`, "[data-cockpit='entlastung']");
      await page.click("[data-entlastung-geste='entscheiden']");
      await page.waitForSelector("[data-entlastung-antwort]");
      await ruhig(page);
      m = await page.evaluate(messen, "[data-cockpit='entlastung']");
      pruefen(fehler, `${name} entscheiden`, m, breite);
      expect(m.text).toContain("Simulieren ist nicht verfügbar.");
      if (m.rufe.length !== vorher) fehler.push(`${name}: appel réseau au clic ${JSON.stringify(m.rufe.slice(vorher))}`);
      const ganz = await page.evaluate(messen, "main");
      if (ganz.scroll > 0) fehler.push(`${name}: défilement horizontal de la page ${ganz.scroll}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 600000);
});
