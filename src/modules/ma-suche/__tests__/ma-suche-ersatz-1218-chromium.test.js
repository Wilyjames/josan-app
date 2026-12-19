// COUVERTURE 1218 (C24) — banc chromium de la clé fix:ma_suche_ersatz_1218 (rapport docs/couverture-1218 : seule clé de
// la recherche MA sans rendu dans un vrai navigateur).
//  ① clé AUS (absente) : le Tor monte la feuille de la palette (MaC2Suche, « Suchen ») — l'app d'hier ; une recherche
//     sans résultat dit « Nichts gefunden. » ;
//  ② clé « an » : le Tor monte le repli (le composant passé en `ersatz`, mêmes props), pas la feuille ;
//  ③ une valeur autre que « an » (« aus ») : comme AUS ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, pas de défilement en largeur.
// Aucun fichier source touché. DONNÉES INVENTÉES (aucune semaine, aucun nom, aucune paie).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import MaC2SucheTor from "src/modules/ma-suche/MaC2SucheTor.jsx";
const Ersatz = (p) => h("div", { "data-ersatz": "", "data-props": Object.keys(p).sort().join(",") }, "Ersatz-Suche");
const karte = (K) => { _readFromFuerBank(K); schalterLeserSetzen(() => K); };
const props = { ersatz: Ersatz, data: { weeks: [] }, name: "", antraege: [], onClose: () => {} };
for (const [id, K] of [["aus", {}], ["an", { "fix:ma_suche_ersatz_1218": "an" }], ["anders", { "fix:ma_suche_ersatz_1218": "aus" }]]) {
  karte(K);
  // chaque racine garde SA carte : le Tor relit la clé à chaque rendu (getter MQ_SUCHE.blatt)
  const Fest = () => { karte(K); return h(MaC2SucheTor, props); };
  flushSync(() => createRoot(document.getElementById(id)).render(h(QueryClientProvider, { client: new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } }) }, h(Fest))));
}
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("couverture · fix:ma_suche_ersatz_1218 (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="aus"></div><div id="an"></div><div id="anders"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    await page.locator('#aus [data-anker="ma-suche"]').waitFor();
    // ① AUS : la feuille de la palette, pas le repli
    expect(await page.locator("#aus [data-ersatz]").count()).toBe(0);
    expect(await page.locator('#aus [role="dialog"]').getAttribute("aria-label")).toBe("Suchen");
    await page.locator("#aus input").first().fill("zz");
    await page.waitForFunction(() => document.querySelector("#aus").innerText.includes("Nichts gefunden."));
    // ② AN : le repli, avec les mêmes props (sans « ersatz »), et pas la feuille
    expect(await page.locator('#an [data-anker="ma-suche"]').count()).toBe(0);
    expect(await page.locator("#an [data-ersatz]").getAttribute("data-props")).toBe("antraege,data,name,onClose");
    // ③ toute autre valeur : comme AUS
    expect(await page.locator('#anders [data-anker="ma-suche"]').count()).toBe(1);
    expect(await page.locator("#anders [data-ersatz]").count()).toBe(0);
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
