// QUELLEN · K4 dans Chromium — le bloc « Erste Tranche » du Vergleich à 390 et 1280 : les Kennungen visibles, pas de
// défilement en largeur de la page (les tableaux défilent dans leur cadre), 0 requête, 0 erreur. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
const K = { "concept:v2_ecran_vergleich_1217": "an", "concept:v2_vergleich_tranche_1218": "an" };
_readFromFuerBank(K); schalterLeserSetzen(() => K);
createRoot(document.getElementById("wurzel")).render(h(V2Vergleich));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("K4 · Erste Tranche im Vergleich (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    await page.locator("[data-v2-tranche-vergleich]").waitFor();
    expect(await page.locator('[data-tabelle="tranche-einzeln-zusammen"] tbody tr').count()).toBeGreaterThan(0);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
