// C2-PATCHS-POSE-N (compte 2, I38, 19.12.2026) · défaut R3 de la recette pose n : à 390 px, les deux tableaux de la
// « Erste Tranche » (TrancheVergleich.jsx:20,30) font 416 et 357 px, plus larges que l'écran (défilement caché dans
// .v2e-scroll). Correctif : au téléphone (conteneur ≤ 40rem) disposition empilée, une carte par ligne avec l'en-tête de
// colonne devant chaque valeur ; au bureau (1440) le tableau reste un tableau. Pas de px hors 1px ; toute cible tactile
// du bloc ≥ 2.75rem. Clé AUS → rien. DONNÉES INVENTÉES (kopie). Même mesure que le banc c2-recette-pose-n-1219.
import fs from "node:fs";
import path from "node:path";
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

async function messen(breite) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = []; await kx.route(/^https?:\/\//, (q) => { anfragen.push(q.request().url()); return q.abort(); });
  const page = await kx.newPage(); const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\nhtml,body{margin:0}#wurzel{padding:1rem}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.locator("[data-v2-tranche-vergleich]").waitFor();
  const r = await page.evaluate(() => {
    const k = document.querySelector("[data-v2-tranche-vergleich]");
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return {
      breit: [...k.querySelectorAll("table")].map((t) => t.getBoundingClientRect()).filter((b) => b.width > 0 && (b.right > window.innerWidth + 0.5 || b.left < -0.5)).map((b) => Math.round(b.width)),
      kopfSichtbar: [...k.querySelectorAll("thead")].map((x) => getComputedStyle(x).display !== "none"),
      zeilen: k.querySelectorAll('[data-tabelle="tranche-einzeln-zusammen"] tbody tr').length,
      kennungen: [...k.querySelectorAll(".v2e-id")].filter((x) => x.getBoundingClientRect().width > 0).length,
      etiketten: [...k.querySelectorAll("td[data-label]")].length,
      kleineZiele: [...k.querySelectorAll("button,a[href],[role=button],input")].map((x) => x.getBoundingClientRect()).filter((b) => b.width > 0 && (b.height < 2.75 * rem - 0.5 || b.width < 2.75 * rem - 0.5)).length,
      seite: [document.documentElement.scrollWidth, window.innerWidth],
    };
  });
  await kx.close();
  return { ...r, anfragen, fehler };
}

describe("C2 R3 · Erste Tranche au téléphone : aucun tableau plus large que l'écran (Chromium)", () => {
  it("390 : tableaux empilés dans l'écran, valeurs étiquetées, Kennungen visibles, cibles ≥ 2.75rem", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const r = await messen(390);
    expect(r.breit, "tableaux plus larges que 390").toEqual([]);
    expect(r.kopfSichtbar.every((x) => x === false)).toBe(true);
    expect(r.zeilen).toBeGreaterThan(0); expect(r.kennungen).toBe(r.zeilen); expect(r.etiketten).toBeGreaterThan(0);
    expect(r.kleineZiele).toBe(0);
    expect(r.seite[0]).toBeLessThanOrEqual(r.seite[1]);
    expect(r.anfragen).toEqual([]); expect(r.fehler).toEqual([]);
  }, 60000);
  it("1440 : le tableau reste un tableau (en-têtes visibles), rien ne déborde", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const r = await messen(1440);
    expect(r.breit).toEqual([]); expect(r.kopfSichtbar.every((x) => x === true)).toBe(true);
    expect(r.anfragen).toEqual([]); expect(r.fehler).toEqual([]);
  }, 60000);
  it("feuille du bloc : pas de px hors 1px, pas de <select>", () => {
    for (const x of ["../stil.js", "../TrancheVergleich.jsx"]) {
      const s = fs.readFileSync(path.resolve(__dirname, x), "utf8");
      expect(s).not.toMatch(/<select/); expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\d+px\b/);
    }
  });
});
