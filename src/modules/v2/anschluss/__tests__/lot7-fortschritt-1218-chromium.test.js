// V2-RACCORD LOT 7 (plan 1217) · 16.4 à l'écran, dans Chromium : grande semaine réelle (inventée), clé AN —
// la bande de progression, « Abbrechen » → Teilergebnis qualifié, « Weiter rechnen » → contenu complet, puis retour sans
// recalcul. Captures 390/1280 clair/sombre si V2_CAPTURES est défini (docs/v2-1217/ecrans/captures-echt, préfixe fortschritt-).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { setVerlaufAkteur } from "src/lib/verlauf.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import { appStandMelden } from "src/modules/v2/anschluss/appStand.js";
import { _rechnenPauseSetzen } from "src/modules/v2/anschluss/rechnen.js";
import { _laufZaehler } from "src/modules/v2/anschluss/echt.js";
import { v2WerkzeugVersion } from "src/modules/v2/anschluss/werkzeugTor.js";
import { appStandVersion } from "src/modules/v2/anschluss/appStand.js";
import { grosseWelt } from "src/modules/v2/anschluss/mess/grosseWelt.js";
const STAND = grosseWelt({ kaesten: 12, personen: 36, seed: 7, doppelt: 0.1 });
window.__rechnungen = () => _laufZaehler();
// LOT 4f : la bande des sources charge à la demande les outils des métiers (werkzeugTor) et les parts lues (appStand) ;
// chaque arrivée est une NOUVELLE version des entrées, donc un calcul de plus (un calcul par version, LOT 6/7).
window.__versionen = () => v2WerkzeugVersion() + appStandVersion();
window.__zeigen = (ansicht) => {
  const karte = { "concept:v2_ecran_vergleich_1217": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_echte_daten_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  // LOT 4e : le filtre de droits lit le profil courant et la table. Le profil passe par la porte de l'app (verlauf.js
  // setVerlaufAkteur) : verlauf.js, chargé plus tard par la bande des sources, re-pose le lecteur d'acteur (akteurKarte) sur SON acteur.
  setVerlaufAkteur({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" });
  setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }, { rolle: "einsatzleiter", permission: "ansicht.antr" }]);
  _rechnenPauseSetzen(() => new Promise((ok) => setTimeout(ok, 400)));
  appStandMelden(STAND, { an: () => true });
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(ansicht === "vergleich" ? h(V2Vergleich, null) : h(V2Krise, null));
};
`;
const ZIEL = process.env.V2_CAPTURES ? path.resolve(process.env.V2_CAPTURES) : null;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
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
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];

describe("V2-RACCORD LOT 7 · progression et interruption dans Chromium (clé AN, grande semaine)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Krise : bande, Abbrechen, Teilergebnis, Weiter rechnen, Vergleich sans recalcul · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen("krise"));
      const versionen0 = await page.evaluate(() => window.__versionen());
      const band = page.locator('[data-anker="v2.krise"][data-v2-wartet] [data-v2-rechnen="laeuft"]');
      await band.waitFor();
      expect(await band.getAttribute("role")).toBe("status");
      expect(await band.innerText()).toMatch(/(\d+ von \d+ · |wird gerechnet)/);
      expect(await page.locator('[data-anker="v2.krise"]').innerText()).toContain("Echte Daten · nur lesen");
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `fortschritt-laeuft-${wo}`);
      // la page répond pendant le calcul (la main est rendue entre deux étapes)
      const t0 = Date.now(); await page.evaluate(() => 1); expect(Date.now() - t0, `${wo} : page réactive`).toBeLessThan(2000);
      await page.locator("[data-v2-abbrechen]").click();
      const ab = page.locator('[data-v2-rechnen="abgebrochen"]');
      await ab.waitFor();
      expect(await ab.innerText()).toMatch(/Teilergebnis: .*nicht gerechnet\./);
      expect(await ab.innerText()).not.toMatch(/\b0 Std\b/);
      await knipsen(page, `fortschritt-abgebrochen-${wo}`);
      await page.locator("[data-v2-weiter]").click();
      await page.locator('[data-anker="v2.krise.plaene"]').waitFor({ timeout: 60000 });
      expect(await page.locator("[data-v2-wartet]").count()).toBe(0);
      await knipsen(page, `fortschritt-fertig-${wo}`);
      // retour : tout est dans le cache partagé, aucune attente ni second calcul
      // un calcul pour la semaine, plus un au plus par version d'entrée arrivée pendant le calcul (outils, parts du relais)
      const vorher = await page.evaluate(() => window.__rechnungen());
      const neueVersionen = (await page.evaluate(() => window.__versionen())) - versionen0;
      expect(vorher).toBeGreaterThanOrEqual(1);
      expect(vorher - 1, `${wo} : calculs sans nouvelle version d'entrée`).toBeLessThanOrEqual(neueVersionen);
      await page.evaluate(() => window.__zeigen("vergleich"));
      await page.locator('[data-anker="v2.vergleich"][data-echt] [data-tabelle="vergleich"]').waitFor({ state: "attached" });
      expect(await page.locator("[data-v2-wartet]").count()).toBe(0);
      expect(await page.evaluate(() => window.__rechnungen())).toBe(vorher);   // Vergleich : aucun second calcul
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 180000);
  }
});
