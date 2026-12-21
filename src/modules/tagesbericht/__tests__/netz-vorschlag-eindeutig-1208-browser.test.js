// ============================================================
//  M3 (08.12) netz:vorschlag_eindeutig_1208 — LA CARTE ET LE REGROUPEMENT MESURÉS DANS CHROMIUM (deviceScaleFactor 1).
//  Scène browser/vorschlag-eindeutig.jsx : le vrai Cockpit, la vraie feuille, clé AN. 440 / 1280 px × clair / sombre ×
//  (liste repliée, liste ouverte) : aucun défilement horizontal, rien hors de la fenêtre, aucun texte coupé, boutons ≥ 44 px
//  de haut ; « Alle vermerken » = 3 décisions « angenommen ». Captures PNG : $VSL_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/tagesbericht/__tests__/browser/vorschlag-eindeutig.html";
const BILDER = process.env.VSL_BILDER || "";
const SEL = "[data-cockpit='warten']";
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
  const klein = [...(c ? c.querySelectorAll("button") : [])].filter((b) => b.getClientRects().length)
    .map((b) => { const r = b.getBoundingClientRect(); return { t: b.innerText.slice(0, 30), w: r.width, h: r.height }; }).filter((b) => b.h < 44);
  const gekappt = alle.filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible")
    .map((e) => `${e.tagName} ${e.textContent.trim().slice(0, 30)}`);
  return { scroll: d.scrollWidth - d.clientWidth, rechts, links, klein, gekappt, text: c ? c.innerText : "" };
};

describe("netz:vorschlag_eindeutig_1208 — Chromium, 440/1280 × clair/sombre", () => {
  it("carte avec contexte et carte « n × … » : rien ne déborde, rien n'est coupé ; « Alle vermerken » = une décision par proposition", async () => {
    const fehler = [];
    if (BILDER) fs.mkdirSync(BILDER, { recursive: true });
    for (const breite of [440, 1280]) for (const dark of ["0", "1"]) {
      const name = `${breite}px-${dark === "1" ? "dunkel" : "hell"}`;
      const page = await browser.newPage({ viewport: { width: breite, height: 1000 }, deviceScaleFactor: 1 });
      const jsFehler = [];
      page.on("pageerror", (e) => jsFehler.push(String(e)));
      await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
      await page.goto(`${basis}${SEITE}?dark=${dark}`, { timeout: 120000 });
      await page.waitForSelector("[data-cockpit-gruppe]", { timeout: 90000 });
      const pruefen = async (schritt) => {
        await page.mouse.move(0, 0);
        const m = await page.evaluate(messen, SEL);
        const n = `${name} ${schritt}`;
        if (m.scroll > 0) fehler.push(`${n}: défilement horizontal ${m.scroll}`);
        if (m.rechts > breite + 0.5 || m.links < -0.5) fehler.push(`${n}: déborde (${m.links}…${m.rechts})`);
        if (m.gekappt.length) fehler.push(`${n}: coupé ${m.gekappt.join(" | ")}`);
        if (m.klein.length) fehler.push(`${n}: boutons < 44 px ${JSON.stringify(m.klein)}`);
        if (BILDER) {
          await (await page.$("[data-cockpit-kontext]")).evaluate((e) => e.closest("li").setAttribute("data-bild", "karte"));
          await (await page.$("[data-cockpit-karte='warten'][data-cockpit-gruppe='2']")).screenshot({ path: path.join(BILDER, `${name}-${schritt}-gruppe.png`) });
          await (await page.$("[data-bild='karte']")).screenshot({ path: path.join(BILDER, `${name}-${schritt}-karte.png`) });
          await (await page.$(SEL)).screenshot({ path: path.join(BILDER, `${name}-${schritt}-alles.png`) });
        }
        return m;
      };
      let m = await pruefen("1-zu");
      expect(m.text).toContain("2 × „Fahrzeugübernahme prüfen");
      expect(m.text).toContain("B-JS 202 · Rückgabe · 06.12.2026 · Muster B");
      await page.evaluate(() => { for (const d of document.querySelectorAll("[data-cockpit-gruppe-liste]")) d.open = true; });
      m = await pruefen("2-offen");
      expect(m.text).toContain("1. B-JS 101 · Übernahme · 07.12.2026 · Muster A");
      await page.click("[data-cockpit-gruppe='3'] [data-cockpit-geste='alle']");
      await page.waitForFunction(() => window.__rufe.length === 3);
      const rufe = await page.evaluate(() => window.__rufe);
      expect(rufe.every((r) => r.stand === "angenommen")).toBe(true);
      expect(new Set(rufe.map((r) => r.id)).size).toBe(3);
      if (jsFehler.length) fehler.push(`${name}: ${jsFehler.join(" | ")}`);
      await page.close();
    }
    expect(fehler).toEqual([]);
  }, 840000);   // machine chargée : la première page transforme tout le graphe
});
