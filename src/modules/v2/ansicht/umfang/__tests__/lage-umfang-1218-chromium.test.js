// QUELLEN · LOT H (version VUE) dans Chromium — « Umfang » : choisir un chantier filtre la Lage, le choix survit au
// rechargement pour le MÊME profil, un autre profil voit tout ; 390 et 1280 ; 0 requête, 0 erreur, pas de défilement en
// largeur. DONNÉES INVENTÉES (copie de référence de la Lage).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { LageVollAnsicht } from "src/modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "src/modules/v2/ansicht/lage/kopie.js";
const K = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", "concept:v2_lage_umfang_1218": "an" };
_readFromFuerBank(K); schalterLeserSetzen(() => K);
const profil = new URLSearchParams(location.search).get("profil") || "";
createRoot(document.getElementById("wurzel")).render(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: [], heute: "2026-12-14", profil }));
`;
const SEITE = "http://lage.bank/";
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("H · Umfang de la Lage, mémorisé par profil (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = [];
    await kx.route(/^https?:\/\//, (q) => {
      if (q.request().url().startsWith(SEITE)) return q.fulfill({ contentType: "text/html", body: `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>` });
      anfragen.push(q.request().url()); return q.abort();
    });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    const L = '[data-anker="v2.lage.voll"]';
    const laden = async (profil) => { await page.goto(`${SEITE}?profil=${profil}`); await page.addScriptTag({ content: skript }); await page.locator(`${L} [data-v2-umfang]`).waitFor({ state: "attached" }); };
    const zeilen = () => page.locator(`${L} [data-geste="v2l-einsatz"]`).count();
    await laden("chefin");
    const alle = await zeilen();
    expect(await page.locator(`${L} [data-v2-umfang]`).getAttribute("data-v2-umfang")).toBe("alle");
    await page.locator(`${L} [data-v2-umfang] summary`).click();
    const ort = await page.locator(`${L} [data-geste="v2-umfang-ort"]`).first().getAttribute("data-ort");
    await page.locator(`${L} [data-geste="v2-umfang-ort"]`).first().click();
    await page.locator(`${L} [data-v2-umfang="diese"]`).waitFor({ state: "attached" });
    const gefiltert = await zeilen();
    expect(gefiltert).toBeGreaterThan(0); expect(gefiltert).toBeLessThan(alle);
    expect(await page.locator(`${L} [data-geste="v2l-einsatz"] b`).allTextContents()).toSatisfy((l) => l.every((t) => t.endsWith(` ${ort}`)));
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    // rechargement, même profil : le choix revient ; autre profil : tout
    await laden("chefin");
    expect(await page.locator(`${L} [data-v2-umfang]`).getAttribute("data-v2-umfang")).toBe("diese");
    expect(await zeilen()).toBe(gefiltert);
    await laden("einsatzleiter");
    expect(await page.locator(`${L} [data-v2-umfang]`).getAttribute("data-v2-umfang")).toBe("alle");
    expect(await zeilen()).toBe(alle);
    // « alle Baustellen » efface le choix
    await laden("chefin");
    await page.locator(`${L} [data-v2-umfang] summary`).click();
    await page.locator(`${L} [data-geste="v2-umfang-alle"]`).click();
    await laden("chefin");
    expect(await zeilen()).toBe(alle);
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 90000);
});
