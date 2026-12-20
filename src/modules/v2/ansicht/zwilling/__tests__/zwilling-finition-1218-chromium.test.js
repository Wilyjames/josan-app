// ============================================================
//  V2 · Lot P-B « finitions crise » dans Chromium (fenêtre P, 18.12.2026) — clé concept:v2_krise_finition_1218 AN,
//  390 et 1280 × clair et sombre, gestes réels : ① profil Geld (chefin) : « Drei Pläne » P0/P1/P2 = 320/465/545 € marqués
//  « Beispielpreis (Testdaten) », 16:40 en mots ; ② profil hors Geld (einsatzleiter) : chaque plan, chaque perturbation,
//  chaque pas de la chronologie cliqués → aucun « € » dans la page ; 16:40 sans montant ; ③ 0 requête, 0 erreur, pas de
//  défilement en largeur. Captures : seulement si V2_CAPTURES=<dossier>. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
const KARTE = { "concept:v2_ecran_krise_1217": "an", "concept:v2_krise_voll_1218": "an", "concept:v2_krise_finition_1218": "an" };
_readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
window.__zeigen = (drole) => { akteurLeserSetzen(() => ({ drole })); const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w); window.__root.render(h(V2Krise)); };
`;

const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: ZIEL ? 2 : 1 });
  const anfragen = [];
  await ctx.route(/^https?:\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
const text = (page) => page.locator("#wurzel").innerText();
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}

describe("V2 · Lot P-B dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Geld : une vérité ; hors Geld : aucun € · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① Geld
      await page.evaluate(() => window.__zeigen("chefin"));
      const PL = '[data-anker="v2.krise.plaene"]';
      await page.locator(PL).waitFor();
      for (const [id, eur] of [["P0", "320 €"], ["P1", "465 €"], ["P2", "545 €"]]) {
        await page.locator(`${PL} [data-plan="${id}"]`).click();
        expect(await page.locator(`${PL} [data-kosten-zelle]`).innerText(), `${wo} ${id}`).toBe(`${eur} · Beispielpreis (Testdaten)`);
      }
      expect(await page.locator('[data-anker="v2.krise.1640"] [data-titel]').innerText()).toBe("A und B bleiben geschützt. Für C fehlt noch: ein Bett und eine neue Freigabe.");
      expect(await page.locator("[data-finition-marke]").innerText()).toBe("Beispielpreis (Testdaten)");
      expect(await page.evaluate(breitOk), `${wo} : Geld en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `finition-geld-${wo}`);
      // ② hors Geld : tout cliquer, jamais un €
      await page.evaluate(() => window.__zeigen("einsatzleiter"));
      await page.locator('[data-anker="v2.krise.1640"][data-ohne-geld]').waitFor();
      for (const id of ["P0", "P1", "P2"]) { await page.locator(`${PL} [data-plan="${id}"]`).click(); expect(await text(page), `${wo} plan ${id}`).not.toMatch(/€/); }
      const n = await page.locator("[data-stoerung]").count();
      expect(n).toBe(6);
      for (let i = 0; i < n; i++) { await page.locator("[data-stoerung]").nth(i).click(); expect(await text(page), `${wo} Störung ${i}`).not.toMatch(/€/); }
      const schritte = await page.locator("[data-schritt] button").count();
      for (let i = 0; i < schritte; i++) { await page.locator("[data-schritt] button").nth(i).click(); expect(await text(page), `${wo} Schritt ${i}`).not.toMatch(/€/); }
      expect(await text(page)).toContain("Betrag nicht freigegeben");
      expect(await page.evaluate(breitOk), `${wo} : hors Geld en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `finition-ohne-geld-${wo}`);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
