// ============================================================
//  c-stat 09 (11.11.2026) — AU TÉLÉPHONE, LES ONGLETS DE PÉRIODE « Tag » ET « Jahr »
//  FAISAIENT 27 ET 32 px DE LARGE.
//  Mesuré dans le build local (monde de banc, chefin, 390 px, vue Rentabilität) :
//  « Tag » 27×44, « Jahr » 32×44. Un onglet est une commande — Wortlaut (185),
//  l.4037 : 44 px « partout, à toutes les largeurs ». La hauteur y était (styles.js
//  `.seg button{min-height:44px}`), pas la largeur (`min-width:max-content`).
//  Corrigé dans `PeriodSwitch` (StatistikBereich.jsx), sans toucher styles.js.
//  Le banc pose la VRAIE feuille de styles.js et le VRAI PeriodSwitch dans Chromium.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright"; import { existsSync } from "node:fs";
import { css } from "../../../styles.js";
import { PeriodSwitch } from "../components/StatistikBereich.jsx";

let browser;
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));   // 23.12 : le Chromium de la machine d'abord
beforeAll(async () => { browser = await chromium.launch({ args: ["--no-sandbox"], ...(PFAD ? { executablePath: PFAD } : {}) }); }, 120000);
afterAll(async () => { if (browser) await browser.close(); });
const markup = renderToStaticMarkup(<div className="shell"><div className="content"><div className="main"><div className="kf-lt stk">
  <PeriodSwitch periode="monat" setPeriode={() => {}} anker={new Date("2026-11-11T10:00:00Z")} setAnker={() => {}} /></div></div></div></div>);

describe("c-stat 09 · les onglets de période tiennent 44 × 44", () => {
  for (const breite of [390, 820, 1440]) {
    it(`${breite} px : chaque onglet ≥ 44 px de large, aucun débord`, async () => {
      const page = await browser.newPage({ viewport: { width: breite, height: 800 } });
      await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${markup}</body></html>`);
      const m = await page.$$eval(".stk .st-period .seg button", (bs) => bs.map((b) => ({ t: b.textContent.trim(), w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height) })));
      const breiter = await page.evaluate(() => document.documentElement.scrollWidth);
      await page.close();
      expect(m.length).toBe(5);
      for (const x of m) expect(x.w, `« ${x.t} » largeur`).toBeGreaterThanOrEqual(44);
      if (breite <= 820) for (const x of m) expect(x.h, `« ${x.t} » hauteur`).toBeGreaterThanOrEqual(44);
      expect(breiter).toBeLessThanOrEqual(breite);
    }, 60000);
  }
});
