// ============================================================
//  V2 · ÜBERWACHUNG dans Chromium (plan 1217, V2-TERRAIN LOT R8) — le vrai V2Ueberwachung, lecture injectée (aucun réseau), 390,
//  768, 1280 × clair, sombre : ① bandeau et Befunde ; ② ouvrir un Bereich (Zwilling und Vernetzung : le producteur navigateur et
//  vernetzung-tick) ; ③ « Neu lesen » relit (2 lectures) ; ④ hors ligne : « Offline: nicht gelesen » ; ⑤ 0 requête, 0 erreur,
//  pas de défilement en largeur, focus visible. Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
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
import { V2Ueberwachung } from "src/modules/v2/ansicht/ueberwachung/V2Ueberwachung.jsx";
const ROH = { stand: "2026-12-18T18:00:00Z", quellen: [
  { quelle: "kompass", herkunft: "kraftstoff_offen", zuletzt: "2026-12-18T17:30:00Z", offen: 2, nicht_mehr_gemeldet: 3, geschlossen: 0, ohne_grund: 0 },
  { quelle: "ereignis", herkunft: "planaenderung", zuletzt: null, offen: 1, nicht_mehr_gemeldet: 0, geschlossen: 2, ohne_grund: 0 }],
  jobs: [{ name: "vernetzung-tick", zeitplan: "* * * * *", aktiv: true, zuletzt: "2026-12-18T17:59:00Z", status: "succeeded" },
    { name: "ln-mail", zeitplan: "0 6 * * *", aktiv: false, zuletzt: null, status: null }] };
window.__n = 0;
const rpc = async (name) => { window.__n += 1; if (name !== "zwilling_ueberwachung_stand") throw new Error("falsche Porte"); return ROH; };
window.__zeigen = () => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(h(V2Ueberwachung, { rpc })); };
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel, offline = false }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  if (offline) await page.evaluate(() => Object.defineProperty(navigator, "onLine", { get: () => false }));
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
const U = '[data-anker="v2.ueberwachung"]';

describe("V2 · Überwachung dans Chromium", () => {
  for (const breite of [390, 768, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Überwachung · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen());
      await page.locator(`${U}[data-gelesen="ja"]`).waitFor();
      expect(await page.locator(`${U} [data-v2u-band]`).innerText()).toContain("Letzte Meldung eines Browsers: Fr 18.12., 18:30");
      expect(await page.locator(`${U} [data-v2u-faelle]`).innerText()).toContain("3 nicht mehr gemeldet · 2 von einer Person geschlossen · 3 offen");
      const b = page.locator(`${U} [data-bereich="Zwilling und Vernetzung"]`);
      await b.locator("summary").click();
      expect(await b.locator('[data-produzent="vernetzung-faellig"]').innerText()).toContain("nur mit offenem Browser");
      expect(await b.locator('[data-job="vernetzung-tick"]').innerText()).toContain("eingeplant · zuletzt Fr 18.12., 18:59 · erfolgreich");
      expect(await page.locator(`${U} [data-job="ln-mail"]`).getAttribute("data-zustand")).toBe("ausgeschaltet");
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, w]) => a <= w);
      if (ZIEL) { fs.mkdirSync(ZIEL, { recursive: true }); await page.locator(U).screenshot({ path: path.join(ZIEL, `ueberwachung-${wo}.png`) }); }
      await page.locator(`${U} [data-geste="v2-ueberwachung-neu"]`).click();
      await page.waitForFunction(() => window.__n === 2);
      await b.locator("summary").focus();
      await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab");
      const fokus = await page.evaluate(() => { const e = document.activeElement; const s = e && getComputedStyle(e); return !!(e && e.matches(":focus-visible") && (s.outlineStyle !== "none" || s.boxShadow !== "none")); });
      expect(fokus, "focus visible").toBe(true);
      expect(page.fehler).toEqual([]); expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
  it("hors ligne : rien n'est lu, l'écran le dit", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390, dunkel: false, offline: true });
    await page.evaluate(() => window.__zeigen());
    await page.locator(`${U} [data-v2u-band]`).filter({ hasText: "Offline" }).waitFor();
    expect(await page.evaluate(() => window.__n)).toBe(0);
    if (ZIEL) await page.locator(U).screenshot({ path: path.join(ZIEL, "ueberwachung-390-offline.png") });
    await page.context().close();
  }, 120000);
});
