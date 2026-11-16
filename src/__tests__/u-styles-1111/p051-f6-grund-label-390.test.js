// Wagon u-styles n°5 · P051-F6 (M2, bus …rs3c), banc repris tel quel de a/parcours-051-1111 @5b67d14e0a (grund-label-390.rouge.test.js) ; vert par styles.js:2734 (ligne remplacée). Constat d origine : au téléphone (390 px), le libellé « GRUND (PFLICHT — DIE SCHICHT WIRD NICHT VERGÜTET) » du constat « Nicht durchgeführt » est coupé (white-space:nowrap, 347 px de texte dans 315 px) — à verdir par la correction de `.kf-k` pour ce libellé (src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx:614 ou une règle CSS d'un module de style importé par src/styles.js)
//
// PARCOURS 051 (11.11.2026) · profil Lohnbuchhaltung. Mesuré (build local, 390×844) :
// Durchführung › « ✗ Nicht durchgeführt » : le libellé du motif obligatoire, `label.kf-k`,
// scrollWidth 347 > clientWidth 315 ; « VERGÜTET » sort de la carte. C'est la phrase qui
// dit la conséquence pour la paie : elle doit se lire entière.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null; let page = null;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  page = await ctx.newPage();
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("PARCOURS 051 · Durchführung — le motif obligatoire se lit en entier à 390 px", () => {
  it("le libellé du Grund ne déborde pas de sa carte (315 px utiles mesurés)", async () => {
    await page.setContent(`<!doctype html><html lang="de"><head><style>${css}</style></head><body>
      <div style="width:315px" id="karte"><div class="kf-item"><div class="kf-lt-form no-print"><label class="kf-k" id="l">Grund (Pflicht — die Schicht wird nicht vergütet)</label></div></div></div></body></html>`);
    const m = await page.evaluate(() => { const l = document.getElementById("l"); const k = document.getElementById("karte");
      void k; return { sw: l.scrollWidth, cw: l.clientWidth, ws: getComputedStyle(l).whiteSpace, d: getComputedStyle(l).display }; });
    expect(m.sw, `texte de ${m.sw} px dans une boîte de ${m.cw} px (white-space:${m.ws}, display:${m.d})`).toBeLessThanOrEqual(m.cw);
  }, 30000);
});
