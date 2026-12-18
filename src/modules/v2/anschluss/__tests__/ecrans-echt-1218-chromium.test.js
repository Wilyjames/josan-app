// ============================================================
//  V2-RACCORD LOT 4 dans Chromium — les écrans V2 sur les DONNÉES RÉELLES (clé concept:v2_echte_daten_1217 AN),
//  390 et 1280, clair et sombre. L'état « déjà chargé » est INVENTÉ et réaliste (_echtWelt.js) ; il passe par le VRAI
//  relais du Wochenplan (f5bAppHosts.PlanZwilling → planHost → appStand), puis Lage, Dossier, Vergleich, Krise le lisent.
//  Contrôles : bandeau des sources (gelesen / nicht gelesen) au lieu de « Kopie », aucun « bereit », mêmes ids,
//  aucune requête réseau, aucune erreur, pas de défilement en largeur. Captures si V2_CAPTURES=<dossier>.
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
import { V2LageKopf } from "src/modules/v2/ansicht/V2LageKopf.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "src/modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "src/modules/v2/ansicht/V2Krise.jsx";
import * as ZwVh from "src/modules/zwillingRegler/f5bAppHosts.js";
import { echtStand } from "src/modules/v2/anschluss/__tests__/_echtWelt.js";
const STAND = echtStand();
window.__zeigen = (ansicht) => {
  const karte = { "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an",
    "concept:v2_ecran_vergleich_1217": "an", "concept:v2_ecran_krise_1217": "an", "concept:v2_echte_daten_1217": "an" };
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  akteurLeserSetzen(() => ({ name: "", rolle: "einsatzleiter", drole: "einsatzleiter" }));   // LOT 4e : le filtre de droits lit le profil courant et la table
  setRechteZeilen([{ rolle: "einsatzleiter", permission: "ansicht.plan" }, { rolle: "einsatzleiter", permission: "ansicht.antr" }]);
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  const el = ansicht === "wochenplan" ? h(ZwVh.PlanZwilling, { ...STAND, an: false })
    : ansicht === "lage" ? h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-16" })
    : ansicht === "vergleich" ? h(V2Vergleich, null)
    : ansicht === "krise" ? h(V2Krise, null)
    : h(V2Dossier, null);
  window.__root.render(el);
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
const pruefe = async (page, wo, anker) => {
  const t = await page.locator(`[data-anker="${anker}"]`).innerText();
  expect(t, `${wo} ${anker}`).toContain("Echte Daten · nur lesen");
  expect(t, `${wo} ${anker}`).toMatch(/Qualifikationen: gelesen/);
  expect(t, `${wo} ${anker}`).toMatch(/Schulungen: nicht gelesen/);   // LOT 4b : ce qui bloque encore « bereit »
  expect(t, `${wo} ${anker}`).not.toContain("alle Daten erfunden");
  expect(await page.locator(`[data-anker="${anker}"] [data-zustand="bereit"]`).count(), `${wo} ${anker} : jamais bereit`).toBe(0);
  expect(await page.evaluate(breitOk), `${wo} ${anker} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
};

describe("V2-RACCORD LOT 4 · écrans sur données réelles dans Chromium (clé AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Wochenplan → Lage, Dossier, Vergleich, Krise · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① le relais du Wochenplan reçoit l'état de l'app et le dépose
      await page.evaluate(() => window.__zeigen("wochenplan"));
      await page.locator('[data-anker="v2.wochenplan.band"][data-echt] tr[data-engagement]').first().waitFor();
      expect(await page.locator('tr[data-engagement]').count()).toBe(5);
      await pruefe(page, wo, "v2.wochenplan.band");
      await page.locator('tr[data-engagement="KW51-2026|2|2"] button.v2e-vd').click();
      const wpId = await page.locator('[data-anker="v2.wochenplan.band"] [data-verdikt]').getAttribute("data-verdikt");
      expect(await page.locator('[data-anker="v2.wochenplan.band"] [data-verdikt]').innerText()).toMatch(/zu bestätigen/);   // LOT 4b : sources obligatoires lues ; Dokumente/Schulungen bloquent encore « bereit »
      await knipsen(page, `echt-wochenplan-${wo}`);
      // ② Lage : mêmes ids
      await page.evaluate(() => window.__zeigen("lage"));
      await page.locator("[data-v2-verdikte] > summary").click();
      const ids = await page.locator("[data-v2-verdikte] [data-verdikt]").evaluateAll((l) => l.map((x) => x.getAttribute("data-verdikt")));
      expect(ids.length).toBe(5);
      expect(ids, `${wo} : même id que le Wochenplan`).toContain(wpId);
      expect(await page.locator("[data-v2-verdikte] > summary").innerText()).toMatch(/Einsätze dieser Woche/);
      await pruefe(page, wo, "v2.lage.kopf");
      await knipsen(page, `echt-lage-${wo}`);
      // ③ Dossier : la Doppelbelegung réelle
      await page.evaluate(() => window.__zeigen("dossier"));
      await page.locator('[data-anker="v2.dossier.172"][data-echt] [data-doppelt]').waitFor();
      expect(await page.locator("[data-doppelt]").innerText()).toContain("MA-01 · Mo 14.12., 22–6 Uhr");
      await pruefe(page, wo, "v2.dossier.172");
      await knipsen(page, `echt-dossier-${wo}`);
      // ④ Vergleich : tableau / cartes, aucun prix
      await page.evaluate(() => window.__zeigen("vergleich"));
      await page.locator('[data-anker="v2.vergleich"][data-echt]').waitFor();
      const sicht = await page.evaluate(() => ["tabelle", "karten"].map((a) => getComputedStyle(document.querySelector(`[data-ansicht="${a}"]`)).display !== "none"));
      expect(sicht, `${wo} : tableau / cartes`).toEqual(breite < 600 ? [false, true] : [true, false]);
      expect(await page.locator('[data-anker="v2.vergleich"]').innerText()).toContain("nicht gemessen");
      await pruefe(page, wo, "v2.vergleich");
      await knipsen(page, `echt-vergleich-${wo}`);
      // ⑤ Krise
      await page.evaluate(() => window.__zeigen("krise"));
      await page.locator('[data-anker="v2.krise"][data-echt]').waitFor();
      expect(await page.locator('[data-anker="v2.krise"]').innerText()).toContain("MA-01 zweimal eingeplant");
      await page.locator('[data-plan="P1"]').click();
      expect(await page.locator('[data-anker="v2.krise.plaene"]').innerText()).toContain("P1 · mit Verstärkung je offenem Posten");
      await pruefe(page, wo, "v2.krise");
      await knipsen(page, `echt-krise-${wo}`);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 180000);
  }
});
