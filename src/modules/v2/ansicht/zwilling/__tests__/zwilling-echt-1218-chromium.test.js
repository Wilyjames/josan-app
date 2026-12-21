// ============================================================
//  V2 · Lot « Büro / Strategie » dans Chromium (fenêtre P, 18.12.2026) — 390 et 1280 × clair et sombre, gestes réels :
//   ① Büro (porte de lecture INJECTÉE, réponse inventée) : choisir qui manque → les quatre listes, la première échéance ;
//   ② Strategie : plan stocké inventé (welt4Wochen) → 30 Tage, Kosten saisis, « Auf dem Plan rechnen » → semaines lues,
//      options chiffrées ; 90 Tage → semaines non chargées dites ; ③ 0 requête, 0 erreur, pas de défilement en largeur.
//  Captures : seulement si V2_CAPTURES=<dossier>. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { StrategieEcht } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx"; import { BueroEcht } from "src/modules/v2/ansicht/zwilling/BueroEcht.jsx";
import { bueroPorten } from "src/modules/v2/ansicht/zwilling/echt.js";
import { welt4Wochen } from "src/modules/v2/ziel/__tests__/_welt4wochen.js";
const ANTWORT = { profile: [
  { profil: "einsatzleiter", konten: [{ id: "k1", name: "Testkonto Eins" }, { id: "k2", name: "Testkonto Zwei" }], vertretung: "chefin" },
  { profil: "fuhrpark", konten: [{ id: "k3", name: "Testkonto Drei" }], vertretung: "chefin" },
  { profil: "unterkunft", konten: [{ id: "k4", name: "Testkonto Vier" }], vertretung: null },
  { profil: "chefin", konten: [{ id: "k5", name: "Testkonto Fünf" }], vertretung: null } ],
  offen: [
  { id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", schwere: "rot", profile: ["einsatzleiter"], inhaber: [] },
  { id: "f2", titel: "Fahrzeug prüfen", frist: "2026-12-22", schwere: "orange", profile: ["fuhrpark"], inhaber: [] },
  { id: "f3", titel: "Bett buchen für die Nacht zum Montag auf der Baustelle Nord", frist: "2026-12-20", schwere: "info", profile: ["unterkunft"], inhaber: [] } ] };
const P = bueroPorten(async () => ANTWORT);
const w = welt4Wochen({ standorte: 4 });
const STAND = { weeks: w.wochen, sd: w.stammdaten, verf: null };
window.__zeigen = (was) => { const el = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(el);
  window.__root.render(h("section", { className: "v2e" }, was === "buero" ? h(BueroEcht, { porten: P }) : h(StrategieEcht, { stand: STAND, heute: "2026-11-23" }))); };
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("V2 · Büro / Strategie dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Büro und Strategie · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // la feuille V2 (V2Stil) n'est pas montée par BueroEcht seul : on la pose comme le fait l'entrée Szenarien
      await page.addStyleTag({ content: (await import("../stil.js")).V2Z_CSS + (await import("../../stil.js")).V2E_CSS });
      await page.evaluate(() => window.__zeigen("buero"));
      const B = '[data-anker="v2.szenarien.buero"]';
      await page.locator(`${B} [data-konto]`).first().waitFor();
      expect(await page.locator(`${B} [data-konto]`).count()).toBe(5);
      await page.locator(`${B} [data-konto="k3"]`).click();
      await page.locator(`${B} [data-konto="k4"]`).click();
      expect(await page.locator(`${B} [data-buero-text]`).innerText()).toBe("2 fällig · 0 übernommen · 1 Kapazität offen · 1 ohne Empfänger.");
      expect(await page.locator(`${B} [data-erste-frist]`).innerText()).toContain("So 20.12.");
      expect(await page.evaluate(breitOk), `${wo} : Büro en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `echt-buero-${wo}`);
      // ② Strategie
      await page.evaluate(() => window.__zeigen("strategie"));
      const S = '[data-anker="v2.szenarien.strategie"]';
      await page.locator(S).waitFor();
      await page.locator(`${S} [data-kosten="schulung"]`).fill("1200");
      await page.locator(`${S} [data-geste="v2-strategie-rechnen"]`).click();
      await page.locator(`${S} [data-strategie-ergebnis]`).waitFor();
      expect(await page.locator(`${S} [data-strategie-ergebnis]`).innerText()).toContain("4 von 5");
      expect(await page.locator(`${S} [data-option-ergebnis="schulung"]`).innerText()).toContain("1200 €");
      expect(await page.locator(`${S} [data-option-ergebnis="einstellung"]`).innerText()).toContain("nicht gemessen");
      expect(await page.evaluate(breitOk), `${wo} : Strategie en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `echt-strategie-${wo}`);
      await page.locator(`${S} [data-horizont="90"]`).click();
      expect(await page.locator(`${S} [data-strategie-ergebnis]`).count()).toBe(0);
      await page.locator(`${S} [data-geste="v2-strategie-rechnen"]`).click();
      expect(await page.locator(`${S} [data-strategie-ergebnis]`).innerText()).toContain("4 von 13");
      // ③
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
