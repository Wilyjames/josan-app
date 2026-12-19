// A30 dans Chromium — la Lage complète avec le volet « Begriffe » (concept 19.2) : ouvert, les 26 termes lisibles ; 390 et
// 1280 ; fuseau du banc (UTC ou Europe/Berlin) ; réseau coupé : 0 requête, 0 erreur, pas de défilement en largeur.
// Clé AUS : aucun volet. DONNÉES INVENTÉES (copie de la Lage).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const buehne = (an) => `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
const K = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an"${an ? ', "concept:v2_glossar_1219": "an"' : ""} };
_readFromFuerBank(K); schalterLeserSetzen(() => K);
createRoot(document.getElementById("wurzel")).render(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14" }));
`;
let c; const skript = {};
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) { skript.an = await buendeln(buehne(true)); skript.aus = await buendeln(buehne(false)); } }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(breite, an) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, timezoneId: process.env.TZ || "UTC" });
  const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await kx.newPage(); const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: an ? skript.an : skript.aus });
  await page.locator('[data-anker="v2.lage.voll"] [data-v2l-experte]').waitFor({ state: "attached" });
  return { kx, page, anfragen, fehler };
}
const breit = (page) => page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);

describe("A30 · le glossaire dans la Lage (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite} · AN : volet « Begriffe » ouvert, lisible`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const { kx, page, anfragen, fehler } = await seite(breite, true);
    const G = '[data-anker="v2.lage.voll"] [data-v2-glossar]';
    expect(await page.locator(`${G}`).count()).toBe(1);
    await page.locator(`${G} > summary`).click();
    await page.locator(`${G} dt`).first().waitFor();
    expect(await page.locator(`${G} dt`).count()).toBe(26);
    expect(await page.locator(`${G} dt`, { hasText: "Projektierung" }).isVisible()).toBe(true);
    expect(await page.locator(`${G} dd`, { hasText: "Vorschläge, Abläufe und Aktionsketten der App" }).isVisible()).toBe(true);
    expect(await page.locator(G).innerText()).not.toMatch(/\.js#/);
    expect(await breit(page)).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
  for (const breite of [390, 1280]) it(`${breite} · AUS : aucun volet`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const { kx, page, anfragen, fehler } = await seite(breite, false);
    expect(await page.locator("[data-v2-glossar]").count()).toBe(0);
    expect(await breit(page)).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
