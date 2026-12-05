// ============================================================
//  04.12.2026 · M10-B3 — PORTE VISUELLE (ordre de la propriétaire, travail/M10/PORTE-VISUELLE-1204.md) des écrans que le
//  lot B3 touche : Zahlungseingang, Nachweis, NT-Antrag, Parameter (Tracker), Checkliste (Zeitraum), PDF Projekt (sans
//  prix) et PDF Nachtrag (« Beantragt »). Chromium, vraie feuille de l'app, carte des clés de PROD, 390 et 1280, clair et
//  sombre, DONNÉES INVENTÉES, réseau bloqué hors 127.0.0.1. Bornes : 0 erreur JS, 0 débordement horizontal, case à cocher
//  sur la ligne de son libellé. Mesuré et écrit (pas borné : présentation de M11/M12) : graisses par carte.
//  Captures : $B3_BILDER (sinon aucune).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const SEITE = "/src/modules/projekte/__tests__/browser-b3/porte-visuelle.html";
const BILDER = process.env.B3_BILDER || "";
let server, browser, basis;
beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen(); basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

const oeffnen = async (s, breite, dark) => {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(BILDER ? { deviceScaleFactor: 2 } : {}) });
  page.__fehler = []; page.on("pageerror", (e) => page.__fehler.push(e.message));
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
  await page.goto(`${basis}${SEITE}?s=${s}&dark=${dark ? 1 : 0}`, { timeout: 120000 });
  await page.waitForFunction(() => window.__bereit === true);
  if (s === "zahlung") await page.click("[data-anker='projekte.nachtrag-zahlung-oeffnen']");
  if (s === "nachweis") await page.click("[data-anker='projekte.nachtrag-nachweis-oeffnen']");
  await page.waitForTimeout(300);
  return page;
};
const messen = () => {
  const d = document.documentElement; const m = document.querySelector("main") || document.body;
  const alle = [...m.querySelectorAll("*")].filter((e) => e.offsetParent !== null);
  const rechts = Math.max(0, ...alle.map((e) => e.getBoundingClientRect().right));
  const gewichte = [...new Set(alle.filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())).map((e) => getComputedStyle(e).fontWeight))].sort();
  const kaesten = [...m.querySelectorAll("input[type=checkbox]")].filter((e) => e.offsetParent !== null).map((c) => { const l = c.closest("label") || (c.id && document.querySelector(`label[for='${c.id}']`)); if (!l) return null;
    const rc = c.getBoundingClientRect(); const t = [...l.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim()); if (!t) return null; const rg = document.createRange(); rg.selectNodeContents(t); const rt = rg.getBoundingClientRect();
    return Math.abs((rc.top + rc.bottom) / 2 - (rt.top + rt.bottom) / 2) < rt.height; }).filter((x) => x !== null);
  return { scroll: d.scrollWidth - d.clientWidth, rechts, breite: innerWidth, gewichte, kaestenNebenLabel: kaesten.every(Boolean), text: m.innerText.slice(0, 400) };
};
const SZENEN = ["zahlung", "nachweis", "antrag", "parameter", "checkliste"];
const BERICHT = [];

describe("B3 · porte visuelle — écrans du lot sous la carte de prod", () => {
  for (const s of SZENEN) it(`${s} : 390/1280 × clair/sombre — 0 erreur, 0 débordement, cases sur leur ligne`, async () => {
    for (const breite of [390, 1280]) for (const dark of [false, true]) {
      const page = await oeffnen(s, breite, dark);
      const m = await page.evaluate(messen);
      BERICHT.push({ s, breite, dark, scroll: m.scroll, gewichte: m.gewichte.join("/") });
      if (BILDER) await page.screenshot({ path: path.join(BILDER, `${s}-${breite}-${dark ? "dunkel" : "hell"}.png`), fullPage: true });
      expect(page.__fehler, `${s} ${breite} ${dark}`).toEqual([]);
      expect(m.text.length, `${s} : la scène rend quelque chose`).toBeGreaterThan(10);
      expect(m.scroll, `${s} ${breite} ${dark} : débordement horizontal`).toBeLessThanOrEqual(0);
      expect(m.kaestenNebenLabel, `${s} ${breite} : case à cocher hors de la ligne de son libellé`).toBe(true);
      await page.close();
    }
  }, 300000);
  for (const s of ["pdf-projekt", "pdf-nachtrag"]) it(`${s} : le PDF se construit`, async () => {
    const page = await oeffnen(s, 1280, false);
    await page.waitForFunction(() => typeof window.__pdf === "string", null, { timeout: 60000 });
    const b64 = await page.evaluate(() => window.__pdf);
    expect(b64.startsWith("FEHLER"), b64.slice(0, 200)).toBe(false);
    if (BILDER) fs.writeFileSync(path.join(BILDER, `${s}.pdf`), Buffer.from(b64, "base64"));
    await page.close();
  }, 120000);
  it("mesures écrites (graisses par scène)", () => { if (BILDER) fs.writeFileSync(path.join(BILDER, "messung.json"), JSON.stringify(BERICHT, null, 1)); expect(BERICHT.length).toBe(SZENEN.length * 4); });
});
