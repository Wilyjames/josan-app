// QUELLEN · LOT L2 dans Chromium — « Ursache prüfen » ouvre le « Warum? » du premier Einsatz non prêt ; « Optionen
// vergleichen » ouvre les variantes ; 390 et 1280 ; 0 requête, 0 erreur, pas de défilement en largeur. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
// (K-R3-B 20.12) scène sans src/data/backendFlag.js : il tire la paie (l.413), refusée par la garde native dd1995abb4 ; la clé passe par schalterLeserSetzen seule (aucun module de l'écran n'importe backendFlag)
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
const K = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_lage_gesten_1218": "an", "concept:v2_lage_kopf_details_1218": "an" };
schalterLeserSetzen(() => K);
createRoot(document.getElementById("wurzel")).render(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", dossierAn: true }));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("L2 · gestes de l'en-tête de la Lage (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    const L = '[data-anker="v2.lage.voll"]';
    await page.locator(`${L} [data-geste="v2l-ursache"]`).waitFor();
    // le volet montre d'abord le premier cas ; on choisit l'autre, puis « Ursache prüfen » revient au premier non prêt
    const ids = await page.locator(`${L} [data-geste="v2l-einsatz"]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
    await page.locator(`${L} [data-verdikt="${ids[ids.length - 1]}"]`).click();
    await page.locator(`${L} [data-geste="v2l-ursache"]`).click();
    await page.waitForFunction(() => { const d = document.querySelector('[data-anker="v2.lage.voll"] [data-v2l-volet] details'); return !!(d && d.open); });
    expect(await page.locator(`${L} [data-v2l-volet]`).getAttribute("data-v2l-volet")).toBe(ids[0]);
    await page.locator(`${L} [data-geste="v2l-optionen"]`).click();
    await page.locator('[data-geste="v2l-varianten"][aria-expanded="true"]').waitFor();
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
