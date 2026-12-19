// ============================================================
//  C2-LISTE-KARTE dans Chromium (compte 2, lot F32) — concept 10.2 « Liste oder Karte » : le vrai LageVollAnsicht, clés AN,
//  téléphone (390, tactile) et bureau (1280), clair et sombre :
//   ① la bascule Liste | Karte AU CLAVIER (Tab jusqu'au bouton, Espace / Entrée), aria-pressed suit ;
//   ② Karte : une tuile par Baustelle, choisir un Einsatz met à jour le volet ; retour Liste : la liste d'hier ;
//   ③ cibles ≥ 2.75rem au téléphone ; focus visible ; pas de défilement en largeur ; 0 requête (aucun service de cartes), 0 erreur.
//  ④ clé AUS : aucun bouton de bascule. DONNÉES : copie de référence 17.2 (inventée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: true, wirksam: 280.5 }, { nr: 3, gemessen: true, wirksam: 211.5 },
  { nr: 4, gemessen: true, geschaetzt: true, wirksam: 96 }, { nr: 5, gemessen: false }, { nr: 6, gemessen: false }, { nr: 7, gemessen: false }] };
window.__zeigen = (an) => {
  const KARTE = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", ...(an ? { "concept:v2_liste_karte_1219": "an", "concept:v2_zugang_1219": "an" } : {}) };   /* C2-DEFAUTS-ESSAI-N : depuis C2-ROUGES-BASE (e) ad4ec5687a (PRÊT), les cibles 2.75rem de la Lage sont derrière concept:v2_zugang_1219 */
  _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
  const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
    kette: KETTE, einsaetze: null, heute: "2026-12-14", onGehZu: () => {}, dossierAn: false })); };
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const tel = breite < 600;
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: tel, isMobile: tel, deviceScaleFactor: 1 });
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
const L = '[data-anker="v2.lage.voll"]';
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize);

describe("concept 10.2 « Liste oder Karte » dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Liste ↔ Karte · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ④ clé AUS : pas de bascule
      await page.evaluate(() => window.__zeigen(false));
      await page.locator(`${L} [data-v2l-einsaetze]`).waitFor();
      expect(await page.locator(`${L} [data-v2k-umschalter]`).count(), `${wo} : AUS`).toBe(0);
      // AN
      await page.evaluate(() => window.__zeigen(true));
      await page.locator(`${L} [data-v2k-umschalter]`).waitFor();
      const liste = page.locator(`${L} [data-darstellung="liste"]`), karte = page.locator(`${L} [data-darstellung="karte"]`);
      expect(await liste.getAttribute("aria-pressed")).toBe("true");
      expect(await karte.getAttribute("aria-pressed")).toBe("false");
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(2);
      // ① clavier : focus sur Liste, Tab → Karte, Espace
      await liste.focus();
      await page.keyboard.press("Tab");
      expect(await page.evaluate(() => document.activeElement.getAttribute("data-darstellung")), `${wo} : Tab → Karte`).toBe("karte");
      const ring = await page.evaluate(() => { const s = getComputedStyle(document.activeElement); return parseFloat(s.outlineWidth) > 0 && s.outlineStyle !== "none"; });
      expect(ring, `${wo} : focus visible`).toBe(true);
      await page.keyboard.press("Space");
      await page.locator(`${L} [data-v2k-karte]`).waitFor();
      expect(await karte.getAttribute("aria-pressed")).toBe("true");
      expect(await liste.getAttribute("aria-pressed")).toBe("false");
      // ② tuiles, choix → volet
      expect(await page.locator(`${L} .v2k-ort`).count()).toBe(2);
      expect(await page.locator(`${L} .v2k-ort`).first().getAttribute("data-stufe")).toBe("blockiert");
      expect(await page.locator(`${L} [data-v2k-karte]`).innerText()).toContain("keine Koordinaten gelesen");
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(0);
      const ids = await page.locator(`${L} [data-geste="v2k-einsatz"]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
      expect(ids.length).toBe(2);
      const zweite = page.locator(`${L} [data-geste="v2k-einsatz"][data-verdikt="${ids[1]}"]`);
      await zweite.focus();
      await page.keyboard.press("Enter");
      expect(await page.locator(`${L} [data-v2l-volet]`).getAttribute("data-v2l-volet"), `${wo} : volet suit`).toBe(ids[1]);
      expect(await zweite.getAttribute("aria-pressed")).toBe("true");
      // ③ cibles ≥ 2.75rem au téléphone
      if (breite < 600) {
        const rem = await page.evaluate(remPx);
        const hoehen = await page.locator(`${L} [data-geste="v2k-darstellung"], ${L} [data-geste="v2k-einsatz"]`).evaluateAll((l) => l.map((x) => x.getBoundingClientRect().height));
        for (const hgt of hoehen) expect(hgt, `${wo} : cible`).toBeGreaterThanOrEqual(2.75 * rem - 0.5);
      }
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      // retour Liste au clavier
      await liste.focus();
      await page.keyboard.press("Enter");
      expect(await page.locator(`${L} [data-v2k-karte]`).count()).toBe(0);
      expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(2);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
