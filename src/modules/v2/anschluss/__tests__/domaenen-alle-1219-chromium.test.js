// ============================================================
//  K-R5b dans Chromium — clé concept:v2_domaenen_alle_1219 AN (avec concept:v2_echte_daten_1217 AN), 390 et 1280, clair et sombre.
//  Le Wochenplan réel reçoit l'état inventé « tout lu » (Fuhrpark, Unterkunft, Material, Vertretungsplan) par le VRAI relais
//  (f5bAppHosts.PlanZwilling → planHost → appStand). Contrôles : les cinq lignes par domaine (V2 + V1) sous le bandeau ;
//  la Schicht West nomme son véhicule (« Fahrzeug: eingesetzt XX-1 ») ; aucun id technique visible ; aucune requête réseau,
//  aucune erreur, pas de défilement en largeur. Clé AUS : aucune ligne par domaine. Captures si V2_CAPTURES=<dossier>.
// ============================================================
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
import { akteurLeserSetzen } from "src/lib/akteurKarte.js";
import { setRechteZeilen } from "src/lib/rechteSpeicher.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { v2WerkzeugeSetzen } from "src/modules/v2/anschluss/werkzeugTor.js";
import { appStandTeilMelden } from "src/modules/v2/anschluss/appStand.js";
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
import { SZENEN } from "src/modules/v2/anschluss/__tests__/_domaenenAlleSzenen.js";
const STAND = SZENEN.voll.stand();
window.__zeigen = (an) => {
  const karte = { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_echte_daten_1217": "an", ...(an ? { "concept:v2_domaenen_alle_1219": "an" } : {}) };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  v2WerkzeugeSetzen(SZENEN.voll.werkzeuge);
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));
  setRechteZeilen(["ansicht.plan", "ansicht.antr", "ansicht.fzliste", "ansicht.unterkunft", "ansicht.material", "ansicht.dokumente"].map((permission) => ({ rolle: "einsatzleiter", permission })));
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(h(ZwVh.PlanZwilling, { ...STAND, an: false }));
  // les sources hors Wochenplan arrivent par le relais des parts (zusatz.js en vrai) : même porte, mêmes champs
  appStandTeilMelden({ fuhrpark: STAND.fuhrpark, unterkuenfte: STAND.unterkuenfte, material: STAND.material, vertretungsplan: STAND.vertretungsplan });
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
const breitOk = () => [document.documentElement.scrollWidth, window.innerWidth];
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true });
}
const ID = /\b(F1|H1|A1)\b|Artikel A1|[0-9a-f]{8}-[0-9a-f]{4}-/;

describe("K-R5b · cinq domaines sur le Wochenplan réel dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`clé AN : lignes par domaine, véhicule nommé, aucun id · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen(true));
      const band = page.locator('[data-anker="v2.wochenplan.band"][data-echt]');
      await band.locator("tr[data-engagement]").first().waitFor();
      const zeilen = band.locator("[data-v2-domaenen] [data-domaene]");
      expect(await zeilen.evaluateAll((l) => l.map((x) => x.getAttribute("data-domaene")))).toEqual(["personal", "fahrzeug", "bett", "material", "buero"]);
      const txt = await band.locator("[data-v2-domaenen]").innerText();
      expect(txt).toMatch(/Fahrzeug · V2: 1 von 5 Schichten geprüft/);
      expect(txt).toMatch(/V1 \(Unterkunft\): 1 aktives Haus · 1 Bett/);
      await page.locator('tr[data-engagement="KW51-2026|3|3"] button.v2e-vd').click();
      expect(await band.locator("[data-verdikt]").innerText()).toContain("Fahrzeug: eingesetzt XX-1");
      const alles = await page.locator("#wurzel").innerText();
      expect(alles, `${wo} : aucun id technique`).not.toMatch(ID);
      expect(await page.evaluate(breitOk), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page, `domaenen-alle-an-${wo}`);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 180000);
  }
  it("clé AUS : aucune ligne par domaine, aucun motif « eingesetzt »", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 390, dunkel: false });
    await page.evaluate(() => window.__zeigen(false));
    const band = page.locator('[data-anker="v2.wochenplan.band"][data-echt]');
    await band.locator("tr[data-engagement]").first().waitFor();
    expect(await page.locator("[data-v2-domaenen]").count()).toBe(0);
    await page.locator('tr[data-engagement="KW51-2026|3|3"] button.v2e-vd').click();
    expect(await band.locator("[data-verdikt]").innerText()).not.toContain("eingesetzt");
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 180000);
});
