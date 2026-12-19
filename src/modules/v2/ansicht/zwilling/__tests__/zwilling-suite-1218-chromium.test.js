// ============================================================
//  V2 · LOT D suite dans Chromium (fenêtre P, 18.12.2026) — clé concept:v2_zwilling_suite_1218 AN (+ D-2, crise complète,
//  Ergebniskontrolle), 390 et 1280 × clair et sombre, gestes réels :
//   ① Szenarien : 8 questions ; « Was wäre, wenn … » → Belastungsprobe ; « 16:40 » → l'écran 16:40 ;
//   ② Ziel suchen : 3 variantes, 465 € / +145 € ; plafond 400 € → « überschritten » ; sans Mietwagen ni Bett → 1 variante ;
//   ③ Steuerung : Ergebniskontrolle ouvre l'écran V2 (ancre v2.ergebnis) ; ④ 0 requête, 0 erreur, pas de défilement en largeur.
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
import __faul from "src/components/FaulerBildschirm.jsx"; import { hatRecht as __hatRecht } from "src/lib/rechte.js"; import { meineProfile as __meineProfile } from "src/lib/fixProfileSicht1216.js"; import { appTorSetzen, appTorTeil } from "src/modules/v2/kern/appTor.js"; appTorSetzen({ faul: __faul, hatRecht: __hatRecht, meineProfile: __meineProfile }); window.__porteLeer = () => ["faul", "hatRecht", "meineProfile"].filter((k) => typeof appTorTeil(k) !== "function");   // I149d : la porte A61 (kern/appTor.js) remplie avec les VRAIES fonctions de l'app, comme c2-recette-an (I149) — buendeln ne réécrit que « from \"src/ » ; porte vide = Ergebniskontrolle (faul) jamais montée
const KARTE = { "concept:v2_ecran_steuerung_1218": "an", "concept:v2_ecran_szenarien_1218": "an", "concept:v2_ecran_modi_1218": "an",
  "concept:v2_zwilling_suite_1218": "an", "concept:v2_krise_voll_1218": "an", "concept:v2_ergebnis_1218": "an", "concept:v2_ecran_krise_1217": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
const TABS = [["ziele", "Ziele"], ["szenarien", "Szenarien"], ["vergleich", "Vergleich"], ["autonomie", "Selbstständigkeit"], ["uebersicht", "Übersicht"], ["verlauf", "Dossier"], ["planspiel", "Planspiel"]];
window.__tab = [];
window.__zeigen = (was, mehr) => { if (mehr) { const k = { ...KARTE, ...mehr }; _readFromFuerBank(k); schalterLeserSetzen(() => k); }   // I149d : clés en plus pour UNE scène (echte_daten)
  const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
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

describe("V2 · LOT D suite dans Chromium (clés AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Belastungsprobe, 16:40, Ziel suchen, Ergebniskontrolle · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      expect(await page.evaluate(() => window.__porteLeer()), `${wo} : porte A61 — faul, hatRecht, meineProfile sont des fonctions`).toEqual([]);
      await page.evaluate(() => window.__zeigen("szenarien"));
      const Z = '[data-anker="v2.szenarien"]';
      await page.locator(Z).waitFor();
      expect(await page.locator(`${Z} [data-frage]`).count()).toBe(8);
      // ① Belastungsprobe, 16:40
      await page.locator(`${Z} [data-frage="belastung"]`).click();
      await page.locator(`${Z} [data-anker="v2.krise.belastung"]`).waitFor();
      expect(await page.locator(`${Z} [data-stoerung]`).count()).toBe(6);
      expect(await page.evaluate(breitOk), `${wo} : Belastung en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `suite-belastung-${wo}`);
      await page.locator(`${Z} [data-frage="1640"]`).click();
      await page.locator(`${Z} [data-anker="v2.krise.1640"]`).waitFor();
      expect(await page.evaluate(breitOk), `${wo} : 16:40 en largeur`).toSatisfy(([a, b]) => a <= b);
      // ② Ziel suchen
      await page.locator(`${Z} [data-frage="ziel"]`).click();
      const ZS = `${Z} [data-anker="v2.szenarien.ziel"]`;
      await page.locator(ZS).waitFor();
      expect(await page.locator(`${ZS} [data-variante]`).count()).toBe(3);
      expect(await page.locator(`${ZS} [data-variante="sparsam"]`).innerText()).toContain("465 €");
      await page.locator(`${ZS} [data-grenze="400"]`).click();
      expect(await page.locator(`${ZS} [data-variante="sparsam"]`).innerText()).toContain("überschritten");
      expect(await page.evaluate(breitOk), `${wo} : Ziel en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `suite-ziel-${wo}`);
      await page.locator(`${ZS} [data-hebel="miete"]`).click();
      await page.locator(`${ZS} [data-hebel="bett_zukauf"]`).click();
      expect(await page.locator(`${ZS} [data-variante]`).count()).toBe(1);
      expect(await page.locator(`${ZS} [data-hebel="miete"]`).getAttribute("aria-pressed")).toBe("false");
      // ③ Ergebniskontrolle
      await page.evaluate(() => window.__zeigen("steuerung"));
      const S = '[data-anker="v2.steuerung"]';
      await page.locator(S).waitFor();
      expect(await page.locator(`${S} [data-nicht-verfuegbar]`).count()).toBe(0);
      await page.locator(`${S} [data-geste="v2-steuerung-ergebnis"]`).click();
      await page.locator(`${S} [data-steuerung-ergebnis] [data-anker="v2.ergebnis"]`).waitFor({ timeout: 20000 });
      expect((await page.locator(`${S} [data-steuerung-ergebnis] [data-anker="v2.ergebnis"]`).innerText()).trim().length, `${wo} : Ergebniskontrolle montée, non vide`).toBeGreaterThan(0);
      expect(await page.evaluate(breitOk), `${wo} : Ergebnis en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `suite-ergebnis-${wo}`);
      // ④
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});

// I149d — echte_daten AN, SANS Kopie (aucun client déposé dans la porte : appSupabase() = null) : la Ergebniskontrolle dit
// « nicht gelesen », jamais l'exemple inventé ; contre-épreuve : même scène, echte_daten absente → l'exemple, sans « nicht gelesen ».
describe("V2 · Ergebniskontrolle, données réelles demandées sans Kopie (I149d)", () => {
  async function ergebnisText(mehr) {
    const page = await seite({ breite: 1280, dunkel: false });
    expect(await page.evaluate(() => window.__porteLeer()), "porte A61 remplie").toEqual([]);
    await page.evaluate((m) => window.__zeigen("steuerung", m), mehr);
    const S = '[data-anker="v2.steuerung"]';
    await page.locator(S).waitFor();
    await page.locator(`${S} [data-geste="v2-steuerung-ergebnis"]`).click();
    const E = `${S} [data-steuerung-ergebnis] [data-anker="v2.ergebnis"]`;
    await page.locator(E).waitFor({ timeout: 20000 });
    const t = await page.locator(E).innerText();
    expect(page.anfragen).toEqual([]);
    expect(page.fehler).toEqual([]);
    await page.context().close();
    return t;
  }
  it("echte_daten AN, sans Kopie → « nicht gelesen » ; contre-épreuve AUS → l'exemple, sans « nicht gelesen »", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const an = await ergebnisText({ "concept:v2_echte_daten_1217": "an" });
    expect(an.trim().length, "écran monté, non vide").toBeGreaterThan(0);
    expect(an).toMatch(/nicht gelesen/);
    const aus = await ergebnisText(null);
    expect(aus.trim().length, "écran monté, non vide").toBeGreaterThan(0);
    expect(aus).not.toMatch(/nicht gelesen/);
    expect(aus).not.toEqual(an);
  }, 240000);
});
