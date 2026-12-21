// K-LAGE dans Chromium — 360 / 390 / 1280 : chaque Einsatz porte sa classe, sa raison et son maillon cassé ; le volet
// montre la chaîne de l'Einsatz choisi et « Was du entscheiden kannst » ; choisir un autre Einsatz met le volet à jour
// sans perdre la liste ; codes techniques masqués ; 0 requête, 0 erreur, pas de défilement en largeur. DONNÉES INVENTÉES (copie 17.2).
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
const K = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_lage_komplett_1219": "an" };
schalterLeserSetzen(() => K);
const E = [{ sid: "a", iso: "2026-12-14", stunden: 8, baustelle: "A", geplant: true, stufen: { 3: false } }, { sid: "b", iso: "2026-12-14", stunden: 8, baustelle: "B", geplant: true, stufen: { 3: true } }];
window.__geh = [];
createRoot(document.getElementById("wurzel")).render(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: null, stand: KOPIE_STAND, kopf: null, quellen: {} },
  kette: { glieder: [] }, einsaetze: E, heute: "2026-12-14", dossierAn: true, onGehZu: (z) => window.__geh.push(z.view) }));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("K-LAGE · Lage komplett (Chromium)", () => {
  for (const breite of [360, 390, 1280]) it(`${breite}`, async () => {
    expect(c.browser, `Chromium absent : ${c.grund}`).toBeTruthy();
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="wurzel"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    const L = '[data-anker="v2.lage.voll"]';
    await page.locator(`${L} [data-v2lk-volet]`).waitFor();
    // chaque ligne : classe + raison + maillon cassé, visibles ; aucun code technique visible
    expect(await page.locator(`${L} .v2lk-zeile`).count()).toBe(2);
    for (const z of await page.locator(`${L} .v2lk-zeile`).all()) expect(await z.isVisible()).toBe(true);
    expect(await page.locator(`${L} .v2e-id`).evaluateAll((l) => l.filter((x) => x.offsetParent !== null).length)).toBe(0);
    const sichtbar = await page.locator(L).innerText();
    expect(sichtbar).toContain("Team nicht vollständig: 1 × SA fehlt");
    expect(sichtbar).toContain("Kette bricht bei 2 · Geplant");
    expect(sichtbar).not.toMatch(/v2·[0-9a-f]{4}\b(?! · [AB] ·)/);   // seuls les objets du volet « Experte » replié en portent (non ouvert ici)
    // volet : le blockiert d'abord ; on choisit l'autre : la liste reste, le volet suit
    expect(await page.locator(`${L} [data-v2lk-volet]`).getAttribute("data-v2lk-volet")).toBe("blockiert");
    const ids = await page.locator(`${L} [data-geste="v2l-einsatz"]`).evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
    await page.locator(`${L} [data-verdikt="${ids[1]}"]`).click();
    await page.locator(`${L} [data-v2lk-volet="fragil"]`).waitFor();
    expect(await page.locator(`${L} [data-geste="v2l-einsatz"]`).count()).toBe(2);
    expect(await page.locator(`${L} [data-v2lk-volet] li[data-zustand="offen"]`).first().getAttribute("data-glied")).toBe("3");
    // « Bestätigung nachfassen » ne fait que naviguer vers « Schichten prüfen »
    await page.locator(`${L} [data-geste="v2lk-nachfassen"]`).click();
    expect(await page.evaluate(() => window.__geh)).toEqual(["unbest"]);
    // retour au blockiert : « Varianten öffnen » de l'option ouvre le Dossier (copie)
    await page.locator(`${L} [data-verdikt="${ids[0]}"]`).click();
    await page.locator(`${L} [data-geste="v2lk-ersatz"]`).click();
    await page.locator('[data-geste="v2l-varianten"][aria-expanded="true"]').waitFor();
    const knopf = await page.locator(`${L} [data-geste="v2lk-ersatz"]`).boundingBox();
    expect(knopf.height).toBeGreaterThanOrEqual(43);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    if (process.env.LAGE_KOMPLETT_BILD) await page.screenshot({ path: `${process.env.LAGE_KOMPLETT_BILD}/lage-komplett-${breite}.png`, fullPage: true });
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 90000);
});
