// ============================================================
//  V2 · Audit §09/§10 dans Chromium (fenêtre P, 18.12.2026) — clé concept:v2_audit_zwilling_1218 AN, 390 et 1280 × clair et
//  sombre, gestes réels : ① Szenarien → « Drei Pläne nebeneinander » : trois colonnes, 465 €, la lecture de direction ;
//  ② Büro (porte INJECTÉE, réponse inventée) : la première lecture échoue → « nicht gelesen » + « Erneut lesen » → les
//  comptes, « Gelesen um » ; ③ clé AUS : l'échec reste sans bouton ; 0 requête, 0 erreur, pas de défilement en largeur.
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
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Szenarien } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { BueroEcht } from "src/modules/v2/ansicht/zwilling/BueroEcht.jsx";
import { bueroPorten } from "src/modules/v2/ansicht/zwilling/echt.js";
import { V2Stil } from "src/modules/v2/ansicht/Teile.jsx";
import { V2Z_CSS } from "src/modules/v2/ansicht/zwilling/stil.js";
const BASIS = { "concept:v2_ecran_szenarien_1218": "an", "concept:v2_zwilling_suite_1218": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an" };
const ANTWORT = { profile: [
  { profil: "einsatzleiter", konten: [{ id: "k1", name: "Testkonto Eins" }, { id: "k2", name: "Testkonto Zwei" }], vertretung: "chefin" },
  { profil: "chefin", konten: [{ id: "k5", name: "Testkonto Fünf" }], vertretung: null } ],
  offen: [ { id: "f1", titel: "Ersatz einplanen", frist: "2026-12-21", schwere: "rot", profile: ["einsatzleiter"], inhaber: [] } ] };
window.__karte = (audit) => { const k = audit ? { ...BASIS, "concept:v2_audit_zwilling_1218": "an" } : { ...BASIS }; _readFromFuerBank(k); schalterLeserSetzen(() => k); };
window.__zeigen = (was) => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  if (was === "szenarien") return window.__root.render(h(V2Szenarien));
  let n = 0;
  const P = bueroPorten(async () => { n += 1; if (n === 1) throw Object.assign(new Error("weg"), { code: "08006" }); return ANTWORT; });
  window.__root.render(h("section", { className: "v2e" }, h(V2Stil), h("style", null, V2Z_CSS), h(BueroEcht, { porten: P }))); };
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

describe("V2 · Audit §09/§10 dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Drei Pläne, Büro erneut lesen, AUS · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① Drei Pläne nebeneinander
      await page.evaluate(() => { window.__karte(true); window.__zeigen("szenarien"); });
      const Z = '[data-anker="v2.szenarien"]';
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} [data-frage]`).count()).toBe(9);
      await page.locator(`${Z} [data-frage="plaene"]`).click();
      const PL = `${Z} [data-anker="v2.szenarien.plaene"]`;
      await page.locator(PL).waitFor();
      expect(await page.locator(`${PL} [data-plan-spalte]`).count()).toBe(3);
      expect(await page.locator(`${PL} [data-plan-spalte="P1"]`).innerText()).toContain("465 €");
      expect(await page.locator(`${PL} [data-lesung]`).innerText()).toContain("80 € weniger");
      const spalten = await page.locator(`${PL} [data-plan-spalte]`).evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)));
      if (breite >= 1280) expect(new Set(spalten).size, `${wo} : trois colonnes côte à côte`).toBe(1);
      expect(await page.evaluate(breitOk), `${wo} : Pläne en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `audit-plaene-${wo}`);
      // ② Büro : échec → Erneut lesen → lu
      await page.evaluate(() => window.__zeigen("buero"));
      const B = '[data-anker="v2.szenarien.buero"]';
      await page.locator(`${B} [data-geste="v2-buero-erneut"]`).waitFor();
      expect(await page.locator(B).innerText()).toContain("nicht gelesen");
      await knipsen(page, `audit-buero-fehler-${wo}`);
      await page.locator(`${B} [data-geste="v2-buero-erneut"]`).click();
      await page.locator(`${B} [data-gelesen-um]`).waitFor();
      expect(await page.locator(`${B} [data-konto]`).count()).toBe(3);
      expect(await page.locator(`${B} [data-gelesen-um]`).innerText()).toMatch(/Gelesen um \d{2}:\d{2}/);
      expect(await page.evaluate(breitOk), `${wo} : Büro en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `audit-buero-${wo}`);
      // ③ AUS : la même panne, sans bouton ; pas de question en plus
      await page.evaluate(() => { window.__karte(false); window.__zeigen("buero"); });
      await page.locator(`${B} .v2e-ng`).waitFor();
      expect(await page.locator(`${B} [data-geste="v2-buero-erneut"]`).count()).toBe(0);
      await page.evaluate(() => window.__zeigen("szenarien"));
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} [data-frage]`).count()).toBe(8);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
