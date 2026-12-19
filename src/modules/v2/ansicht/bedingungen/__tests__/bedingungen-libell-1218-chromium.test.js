// COUVERTURE 1218 (C24) — banc chromium de la clé concept:v2_bedingungen_libell_1218 (allumage-pose-m.md § 3 : elle s'allume
// parmi les premières et n'avait pas de rendu dans un vrai navigateur).
//  ① clé AUS : bedingungenLibellDazu() ne rend rien ;
//  ② clé AN : « 107 Std. nach Ursache · Überschneidungen noch offen » (le cas chiffré du concept 10.2), « außerdem Kraftstoff:
//     3 Fälle » ; « Betroffene Schichten » ouvre la réconciliation par cause, un second toucher la referme ;
//  390 et 1280 : 0 requête réseau, 0 erreur de page, pas de défilement en largeur, jamais « 0 Std. ».
// Aucun fichier source touché. DONNÉES INVENTÉES (causes et heures du concept, aucun nom, aucune paie).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2_BEDINGUNGEN_LIBELL_SCHALTER } from "src/modules/v2/ansicht/bedingungen/schalter.js";
import { BedingungenLibell, bedingungenLibellDazu } from "src/modules/v2/ansicht/bedingungen/BedingungenLibell.jsx";
const B = (key, label, stunden, faelle) => ({ key, label, profil: key, faelle, stunden, einheit: stunden == null ? "Fälle" : "h" });
const KONZEPT = [B("person_regel", "Person in Regel", 59, 6), B("unterkunft", "Unterkunft", 40, 3), B("material", "Material", 8, 1), B("kraftstoff", "Kraftstoff", null, 3), B("fahrt", "Fahrt", null, 0)];
let K = {}; _readFromFuerBank(K); schalterLeserSetzen(() => K);
createRoot(document.getElementById("aus")).render(h("div", null, bedingungenLibellDazu(KONZEPT)));
K = { [V2_BEDINGUNGEN_LIBELL_SCHALTER]: "an" }; _readFromFuerBank(K); schalterLeserSetzen(() => K);
createRoot(document.getElementById("an")).render(h("div", null, bedingungenLibellDazu(KONZEPT) || h(BedingungenLibell, { bed: KONZEPT })));
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

describe("couverture · libellé « Bedingungen » de la Lage (Chromium)", () => {
  for (const breite of [390, 1280]) it(`${breite}`, async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600 });
    const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
    const page = await kx.newPage(); const fehler = [];
    page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
    await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body><div id="aus"></div><div id="an"></div></body></html>`);
    await page.addScriptTag({ content: skript });
    await page.locator("#an [data-v2-bedingungen-libell]").waitFor();
    // ① AUS : rien
    expect((await page.locator("#aus").innerText()).trim()).toBe("");
    expect(await page.locator("#aus [data-v2-bedingungen-libell]").count()).toBe(0);
    // ② AN : la ligne du concept, puis la réconciliation au toucher
    const an = await page.locator("#an").innerText();
    for (const z of ["107 Std. nach Ursache", "Überschneidungen noch offen", "außerdem Kraftstoff: 3 Fälle"]) expect(an).toContain(z);
    expect(an).not.toMatch(/\b0 Std/);
    expect(await page.locator("#an [data-v2-bedingungen-abgleich]").count()).toBe(0);
    const knopf = page.getByRole("button", { name: "Betroffene Schichten" });
    await knopf.click();
    await page.locator("#an [data-v2-bedingungen-abgleich]").waitFor();
    expect(await page.locator("#an [data-ursache]").evaluateAll((l) => l.map((x) => x.getAttribute("data-ursache")))).toEqual(["person_regel", "unterkunft", "material"]);
    expect(await page.locator("#an [data-v2-bedingungen-abgleich]").innerText()).toContain("die Summe ohne Überschneidung ist noch nicht ermittelt");
    await knopf.click();
    await page.waitForFunction(() => !document.querySelector("#an [data-v2-bedingungen-abgleich]"));
    expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])).toSatisfy(([a, b]) => a <= b);
    expect(anfragen).toEqual([]); expect(fehler).toEqual([]);
    await kx.close();
  }, 60000);
});
