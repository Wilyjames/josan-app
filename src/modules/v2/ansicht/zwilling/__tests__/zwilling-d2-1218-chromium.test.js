// ============================================================
//  V2 · LOT D-2 dans Chromium (fenêtre P, 18.12.2026) — les trois écrans, clés AN, 390 et 1280 × clair et sombre, gestes réels :
//   ① Steuerung : 4 choix, un clic ouvre l'onglet (zuTab), « Gleiches Ziel » avec « nicht gemessen » ;
//   ② Szenarien : 6 questions, « neue Baustelle » calculée (4 jours), une question non branchée le dit ;
//   ③ Digitaler Zwilling : 4 modes ; Unternehmen (Ausfallpunkte) ; « seit deinem letzten Besuch » : 1er passage puis « nichts » ;
//      Karte (liste, aucun GPS) ; Szenarien ; Organisation ;
//   ④ 0 requête, 0 erreur, pas de défilement en largeur, focus visible.
//  Captures : seulement si V2_CAPTURES=<dossier>. Monde d'exercice « erfunden ».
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
import { V2Steuerung, V2Szenarien, V2Modi } from "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
const KARTE = { "concept:v2_ecran_steuerung_1218": "an", "concept:v2_ecran_szenarien_1218": "an", "concept:v2_ecran_modi_1218": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const TABS = [["ziele", "Ziele"], ["szenarien", "Szenarien"], ["vergleich", "Vergleich"], ["autonomie", "Selbstständigkeit"], ["uebersicht", "Übersicht"], ["verlauf", "Dossier"], ["planspiel", "Planspiel"]];
window.__tab = [];
window.__zeigen = (was) => { const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(was === "steuerung" ? h(V2Steuerung, { tabs: TABS, zuTab: (k) => window.__tab.push(k) })
    : was === "szenarien" ? h(V2Szenarien, { zuTab: (k) => window.__tab.push(k) }) : h(V2Modi)); };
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

describe("V2 · LOT D-2 dans Chromium (clés AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Steuerung, Szenarien, Modi · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① Steuerung
      await page.evaluate(() => window.__zeigen("steuerung"));
      const S = '[data-anker="v2.steuerung"]';
      await page.locator(S).waitFor();
      expect(await page.locator(`${S} [data-wahl]`).count()).toBe(4);
      expect(await page.locator(`${S} [data-spalte="historisch"]`).innerText()).toContain("nicht gemessen");
      expect(await page.locator(`${S} [data-spalte="kuenftig"] .v2z-wert`).innerText()).toBe("16 Std.");
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `d2-steuerung-${wo}`);
      await page.locator(`${S} [data-geste="v2-steuerung-planspiel"]`).click();
      expect(await page.evaluate(() => window.__tab)).toEqual(["planspiel"]);
      await page.locator(`${S} [data-geste="v2-steuerung-ziele"]`).focus();
      await page.keyboard.press("Tab");
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      // ② Szenarien
      await page.evaluate(() => window.__zeigen("szenarien"));
      const Z = '[data-anker="v2.szenarien"]';
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} [data-frage]`).count()).toBe(6);
      expect(await page.locator(`${Z} [data-v2-simulation]`).innerText()).toBe("Simulation · keine Änderungen am Einsatzplan");
      await page.locator(`${Z} [data-frage="neu"]`).click();
      expect(await page.locator(`${Z} [data-anker="v2.szenarien.neu"] [data-tag]`).count()).toBe(4);
      expect(await page.locator(`${Z} [data-frage="neu"]`).getAttribute("aria-pressed")).toBe("true");
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `d2-szenarien-${wo}`);
      await page.locator(`${Z} [data-frage="strategie"]`).click();
      expect(await page.locator(`${Z} [data-offen="strategie"]`).innerText()).toContain("noch nicht angeschlossen");
      await page.locator(`${Z} [data-frage="vergleich"]`).click();
      await page.locator(`${Z} [data-geste="v2-szenarien-vergleich"]`).click();
      expect(await page.evaluate(() => window.__tab)).toEqual(["planspiel", "vergleich"]);
      // ③ Modi
      await page.evaluate(() => { try { window.localStorage.clear(); } catch { /* */ } window.__zeigen("modi"); });
      const M = '[data-anker="v2.modi"]';
      await page.locator(M).waitFor();
      expect(await page.locator(`${M} [data-modus-wahl]`).count()).toBe(4);
      // page sans origine (setContent) : le navigateur ne garde rien → l'écran le dit, il ne promet aucun vergleich
      const speicher = await page.evaluate(() => { try { window.localStorage.setItem("x", "1"); return true; } catch { return false; } });
      expect(await page.locator(`${M} [data-seit]`).getAttribute("data-seit")).toBe(speicher ? "erst" : "kein-speicher");
      expect(await page.locator(`${M} [data-anker="v2.modi.einzelpunkte"]`).innerText()).toContain("S1");
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `d2-modi-unternehmen-${wo}`);
      await page.evaluate(() => window.__zeigen("modi"));
      await page.locator(`${M} [data-anker="v2.modi.seit"]`).waitFor();
      expect(await page.locator(`${M} [data-seit]`).getAttribute("data-seit")).toBe(speicher ? "gleich" : "kein-speicher");
      await page.locator(`${M} [data-modus-wahl="karte"]`).click();
      expect(await page.locator(`${M} [data-ort]`).count()).toBe(3);
      expect(await page.locator(`${M} [data-modus="karte"]`).innerText()).toContain("kein GPS");
      await knipsen(page, `d2-modi-karte-${wo}`);
      await page.locator(`${M} [data-modus-wahl="szenarien"]`).click();
      await page.locator(`${M} [data-anker="v2.szenarien"]`).waitFor();
      await page.locator(`${M} [data-modus-wahl="organisation"]`).click();
      expect(await page.locator(`${M} [data-v2-simulation]`).count()).toBe(0);
      expect(await page.evaluate(breitOk)).toSatisfy(([a, b]) => a <= b);
      // ④ réseau, erreurs
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
