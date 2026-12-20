// ============================================================
//  QUELLEN · montage dans Chromium (R3 + E4) — les vrais composants V2 (VerdiktBlock, Lage complète, Terrain Leitung)
//  avec concept:v2_quellen_1218 + concept:v2_echte_daten_1217 AN, à 390 et 1280, clair et sombre :
//  chaque élément porte « Stand hh:mm · Quelle » et son état ; pas de défilement en largeur ; 0 requête ; 0 erreur.
//  Clé AUS : aucun tampon. Captures : seulement si V2_CAPTURES=<dossier>. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

// Heure FIXE (midi Berlin du jour de la scène, « heute » 2026-12-16) : T0 = UHR − 25 min reste le même jour quelle que soit
// l'heure du banc (avant : Date.now() − 25 min tombait la veille entre 00:00 et 00:25 Berlin → le tampon écrivait la date).
const UHR = new Date("2026-12-16T11:00:00Z");
const T0_MINUTE = UHR.getTime() / 60000 - 25;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { appStandMelden } from "src/modules/v2/anschluss/appStand.js";
import { V2Stil, VerdiktBlock } from "src/modules/v2/ansicht/Teile.jsx";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
import { TerrainLeitungKarten } from "src/modules/v2/ansicht/terrain/V2TerrainLeitung.jsx";
import { stempelEinzeln } from "src/modules/v2/quellen/montage.jsx";
const T0 = ${T0_MINUTE};
const KETTE = { glieder: [1, 2, 3, 4, 5, 6, 7].map((nr) => ({ nr, gemessen: nr < 4, wirksam: 200 })) };
const V = { id: "v:A", kurz: "A1", zustand: "zu_bestaetigen", baustelle: "A", gruende: ["Posten offen"], quellen: { Wochenplan: "gelesen", Stammdaten: "gelesen", Material: "nicht gelesen" } };
const V2 = { id: "v:B", kurz: "B1", zustand: "bereit", baustelle: "B", gruende: [], quellen: { Wochenplan: "gelesen", Stammdaten: "gelesen" } };
const KARTEN = { leer: false, zaehlung: { bereit: 1, zu_bestaetigen: 1 }, karten: [
  { id: "v:A", kurz: "A1", zustand: "zu_bestaetigen", baustelle: "A", zeit: "22–6 Uhr", team: "", satz: "Posten offen", weitere: 0, fehlend: [], nichtGelesen: ["Material"] },
  { id: "v:B", kurz: "B1", zustand: "bereit", baustelle: "B", zeit: "22–6 Uhr", team: "", satz: "Alle Pflichtquellen gelesen, alle Posten besetzt.", weitere: 0, fehlend: [], nichtGelesen: [] }] };
window.__zeigen = (an) => {
  const K = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", ...(an ? { "concept:v2_quellen_1218": "an" } : {}) };
  _readFromFuerBank(K); schalterLeserSetzen(() => K);
  appStandMelden({ weeks: [], sd: {} }, { jetzt: () => T0 });
  const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(h("div", { style: { display: "flex", flexDirection: "column", gap: "1rem" } },
    h("section", { className: "v2e", "data-anker": "q.block" }, h(V2Stil), h(VerdiktBlock, { v: V, titel: "Baustelle A" }), h(VerdiktBlock, { v: V2, titel: "Baustelle B" }),
      h("p", { "data-anker": "q.einzeln" }, stempelEinzeln({ quelle: "Vertretungsplan", gelesen: false }))),
    h(TerrainLeitungKarten, { karten: KARTEN }),
    h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: false, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: { Wochenplan: "gelesen" } },
      kette: KETTE, einsaetze: [], heute: "2026-12-16", dossierAn: false })));
};
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  await ctx.clock.setFixedTime(UHR);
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

describe("QUELLEN · tampons dans les écrans V2 (Chromium)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`AN · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen(true));
      await page.locator('[data-anker="v2.lage.voll"]').waitFor();
      const texte = await page.locator("[data-v2-stempel]:not([data-v2-quellen-kopf] *)").evaluateAll((l) => l.map((x) => [x.getAttribute("data-zustand"), x.innerText]));
      expect(texte.length).toBeGreaterThanOrEqual(6);
      for (const [, t] of texte) expect(t).toMatch(/^Stand (\d\d:\d\d|nicht gemessen) · /);
      const block = await page.locator('[data-anker="q.block"] [data-v2-stempel]').evaluateAll((l) => l.map((x) => x.innerText));
      expect(block[0]).toMatch(/^Stand \d\d:\d\d · Wochenplan \+ Stammdaten \+ Material · nicht gelesen$/);
      expect(block[1]).toMatch(/^Stand \d\d:\d\d · Wochenplan \+ Stammdaten$/);
      expect(block[2]).toBe("Stand nicht gemessen · Vertretungsplan · nicht gelesen");
      expect(await page.locator('[data-anker="v2.terrain.leitung"] [data-v2-stempel]').count()).toBe(2);
      expect(await page.locator('[data-anker="v2.lage.voll"] [data-v2-quellen-kopf] summary').innerText()).toBe("Quellen: 1 gelesen");   // en-tête 10.2
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      if (ZIEL) { fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `quellen-${wo}.png`), fullPage: true }); }
      await page.context().close();
    }, 60000);
  }
  it("AUS : aucun tampon", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1280, dunkel: false });
    await page.evaluate(() => window.__zeigen(false));
    await page.locator('[data-anker="v2.lage.voll"]').waitFor();
    expect(await page.locator("[data-v2-stempel]").count()).toBe(0);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 60000);
});
