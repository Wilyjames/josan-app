// ============================================================
//  HOTFIX COORD2 21.12 (capture du Chef, bureau ~1410) — tête de la Lage : sans Einsatz lu, les gestes « Ursache prüfen » /
//  « Optionen vergleichen » deviennent des cartes avec leur raison, la colonne des gestes prend toute la largeur et le titre
//  « Bestätigung nicht gemessen » est écrasé (un mot par ligne). Correctif dans css:v2_lage_seite_1221 (seite1221.jsx) :
//  à partir de 40rem, titre 2fr / gestes 3fr, les gestes passent à la ligne dans leur colonne.
//  ① AN, 0 Einsatz et 30 Einsätze, 1024 / 1410 / 1920 : titre ≥ 30 % de la tête, aucun texte écrasé dans la tête ;
//  ② CONTRE-ÉPREUVE AUS (0 Einsatz, 1410) : le titre est écrasé (le défaut de la capture), avec la règle générale reposée
//     plus bas dans le document comme dans l'app.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { BUEHNE } from "./_lageSeite1221Buehne.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const L = '[data-anker="v2.lage.voll"]';
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function kopf({ breite, an, n }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, reducedMotion: "reduce" });
  await ctx.route(/^https?:\/\//, (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html lang="de" data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate((o) => window.__zeigen(o), { seite: an, doppelt: an, n });
  await page.locator(`${L} .v2e-top`).first().waitFor({ timeout: 20000 });
  // Comme dans l'app : un autre écran V2 de la page (V2Stil) repose PLUS BAS la règle générale de stil.js, qui écrase la
  // règle non ciblée de kopfRaster1221 (même poids, plus tard dans le document).
  await page.evaluate(() => { const s = document.createElement("style"); s.textContent = "@container v2e (min-width:40rem){.v2e-top{grid-template-columns:1fr auto}}"; document.body.appendChild(s); });
  await page.waitForTimeout(150);
  const m = await page.evaluate((L) => {
    const top = document.querySelector(`${L} .v2e-top`);
    const titel = top.firstElementChild;
    const h = titel.querySelector("h1,h2,h3,p") || titel;
    const zeilen = Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight || "20"));
    return { anteil: titel.getBoundingClientRect().width / top.getBoundingClientRect().width, worte: h.textContent.trim().split(/\s+/).length, zeilen };
  }, L);
  await ctx.close();
  return m;
}

describe("Lage · tête au bureau (hotfix 21.12)", () => {
  for (const n of [0, 30]) for (const breite of [1024, 1410, 1920]) {
    it(`① AN n=${n} ${breite} : titre lisible`, async () => {
      if (!c.browser) return;
      const m = await kopf({ breite, an: true, n });
      expect(m.anteil).toBeGreaterThanOrEqual(0.3);
      expect(m.zeilen).toBeLessThan(m.worte);
    }, 60000);
  }
  it("② AUS n=0 1410 : le défaut de la capture (titre écrasé)", async () => {
    if (!c.browser) return;
    const m = await kopf({ breite: 1410, an: false, n: 0 });
    expect(m.anteil).toBeLessThan(0.3);
  }, 60000);
});
