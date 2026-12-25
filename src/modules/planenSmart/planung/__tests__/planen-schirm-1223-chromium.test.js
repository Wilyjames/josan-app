// S6-PLANEN lot 1 — LES VRAIS ÉCRANS dans Chromium : la semaine (« Woche vorschlagen ») et le jour (« Kandidaten »), clé éteinte puis allumée.
// Éteinte : l'écran d'hier, le moteur n'est jamais appelé. Allumée : l'impossible n'est plus proposé et la raison se lit.
// PS_BILD=<dossier> : pose aussi les images. Données inventées (_welt.js).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync, mkdirSync } from "node:fs";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { JETZT } from "./_welt.js";

const EIGEN = readFileSync("src/modules/planenSmart/planung/planungSmart.css", "utf8");
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { medizinProfilSetzen, medizinRpcSetzen } from "src/modules/verwaltung/medizinUrteil.js";
import { v2WerkzeugeSetzen } from "src/modules/v2/anschluss/werkzeugTor.js";
import { appStandMelden, appStandTeilMelden } from "src/modules/v2/anschluss/appStand.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "src/modules/fuhrpark/logic.js";
import { sitzplaetze } from "src/modules/fahrgemeinschaft/logic.js";
import PlanungsPanel from "src/modules/einsatzsteuerung/components/PlanungsPanel.jsx";
import AssistentPanel from "src/modules/einsatzsteuerung/components/AssistentPanel.jsx";
import { planenSmartAn } from "src/modules/planenSmart/schalter.js";
import { planWelt } from "src/modules/planenSmart/planung/__tests__/_welt.js";
medizinProfilSetzen("einsatzleiter"); medizinRpcSetzen(async (f) => f.map((x) => ({ maId: x.maId, datum: x.datum, planbar: true, gruende: [] })));
v2WerkzeugeSetzen({ fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze });
window.__geschrieben = [];
window.__zeigen = (was, an, breite) => {
  const K = { "plan.sperre_serveur": "ein", "fix:planungspanel_1218": "an", ...(an ? { "josan:zwilling_eins_1223": "an" } : {}) };
  _readFromFuerBank(K); schalterLeserSetzen(() => K);
  const W = planWelt({ betten: was === "woche" ? 3 : 2 }); const { fuhrpark, material, unterkuenfte, schulungen, maDokumente, dokumentTypen, fuehrerscheine, ...plan } = W.stand;
  appStandMelden(plan, { an: () => true }); appStandTeilMelden({ fuhrpark, material, unterkuenfte, schulungen, maDokumente, dokumentTypen, fuehrerscheine }, { an: () => true });
  const setzen = async (z, name) => { window.__geschrieben.push(name); };
  const posten = { bi: 1, d: 2, funktion: "150 SA", adresse: W.week.blocks[1].addr, baustelle: "Beispielhausen Süd" };
  createRoot(document.getElementById("wurzel")).render(was === "woche"
    ? h(PlanungsPanel, { week: W.week, ctxFuer: W.ctxFuer, stammdaten: W.sd, tuerKontext: W.tuerKontext, onUebernehmen: setzen, telefon: breite < 600, einstellungen: { matrix: W.matrix } })
    : h(AssistentPanel, { tag: 2, baustelle: "Beispielhausen Süd", kunde: "Musterbahn", datumLabel: "23.12.2026", kandidaten: W.namen.filter((n) => n !== "Malik Beispiel"), ctx: W.ctxFuer(), funktion: "150 SA",
        erklaerungOpt: { datum: new Date(2026, 11, 23), tag: 2, funktion: "150 SA", adresse: posten.adresse }, sektionStart: "kandidaten", pruefe: () => ({ erlaubt: true }), onEinplanen: setzen,
        ...(planenSmartAn() ? { machbar: { week: W.week, matrix: W.matrix, posten, onBett: () => { window.__bett = (window.__bett || 0) + 1; } } } : {}) }));
};
`;
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE, { horsScene: ["src/lib/v2Zufuhr.js", "src/modules/zwillingNeu/kern/anschluss.js#berechnetPorten", "src/modules/planspielFassung/vorbereiten/stadt.js"] }); }, 120000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function schirm(was, an, breite, dunkel = false) {
  const kx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 780 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: process.env.PS_BILD ? 2 : 1 });
  await kx.clock.setFixedTime(new Date(JETZT));
  const netz = [], fehler = []; await kx.route(/^https?:\/\//, (q) => { netz.push(q.request().url()); return q.abort(); });
  const page = await kx.newPage(); page.setDefaultTimeout(8000); page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${EIGEN}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([w, a, b]) => window.__zeigen(w, a, b), [was, an, breite]);
  const bild = async (n) => { if (!process.env.PS_BILD) return; mkdirSync(process.env.PS_BILD, { recursive: true }); await page.screenshot({ path: `${process.env.PS_BILD}/${n}-${breite}${dunkel ? "-dunkel" : ""}-${an ? "nachher" : "vorher"}.png`, fullPage: breite >= 600 }); };
  const passt = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  return { page, bild, passt, zu: async () => { expect(netz).toEqual([]); expect(fehler.filter((t) => !/^Failed to resolve module specifier /.test(t))).toEqual([]); expect(await page.evaluate(() => window.__geschrieben)).toEqual([]); await kx.close(); } };
}
const GROESSEN = [[360, false], [768, false], [1440, false], [360, true]];

describe("S6 lot 1 · les écrans", () => {
  for (const [breite, dunkel] of GROESSEN) {
    it(`semaine ${breite}${dunkel ? " sombre" : ""}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const text = {};
      for (const an of [false, true]) {
        const s = await schirm("woche", an, breite, dunkel);
        if (breite < 600) await s.page.locator('[data-anker="planung.tiroir-oeffnen"]').first().click();
        await s.page.locator('[data-anker="planung.woche-vorschlagen"]').filter({ visible: true }).first().click();
        await s.page.locator('[data-anker="planung.vorschlag-zeile"]').first().waitFor();
        await s.passt(); await s.bild("woche"); await s.page.locator('[data-anker="planung.vorschlag-zeile"]').nth(2).scrollIntoViewIfNeeded(); await s.page.evaluate(() => document.querySelectorAll('[data-anker="planung.vorschlag-zeile"]')[2].scrollIntoView({ block: "start" })); if (breite < 600) await s.bild("woche-karten");
        text[an] = await s.page.locator('[data-anker="planung.vorschlag"]').innerText();
        await s.zu();
      }
      expect(text[false]).not.toMatch(/Bett|Fahrzeug|km bis/);
      expect(text[true]).toMatch(/\d+ km bis zur Baustelle/);
      expect(text[true]).toMatch(/freies Bett, noch zu belegen/);
      expect(text[true]).toMatch(/5 \/ 5 offene Posten[\s\S]*Musterdorf Ost[\s\S]*→ Malik Beispiel[\s\S]*Fahrzeug bleibt beim Team/);   // il amène son véhicule : le premier refus ne vide plus la Schicht
    }, 60000);
    it(`jour ${breite}${dunkel ? " sombre" : ""}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const an of [false, true]) {
        const s = await schirm("tag", an, breite, dunkel);
        await s.page.locator('[data-anker="w4-kandidaten"]').waitFor();
        if (an) await s.page.getByText("Fahrzeug, Fahrt und Bett sind geprüft.", { exact: false }).waitFor();
        else expect(await s.page.locator('[data-anker="w4-machbar"]').count()).toBe(0);
        if (an) {
          const karten = s.page.locator('[data-anker^="w4-kandidat-einplanen-"]'), text = await s.page.locator('[data-anker="w4-kandidaten"]').innerText();
          expect(await karten.count()).toBe(6);                                                                   // personne ne disparaît faute de lit
          expect(await karten.first().getAttribute("data-anker")).toBe("w4-kandidat-einplanen-Paula Muster");   // son lit est déjà à son nom : d'abord
          expect(text).toMatch(/Adel Muster[\s\S]*Noch zu tun: Bett noch buchen \(470 km\)/);
          await s.page.locator('[data-anker="planung.bett-buchen"]').first().click(); expect(await s.page.evaluate(() => window.__bett)).toBe(1);
        }
        await s.passt(); await s.bild("tag"); await s.zu();
      }
    }, 60000);
  }
});
