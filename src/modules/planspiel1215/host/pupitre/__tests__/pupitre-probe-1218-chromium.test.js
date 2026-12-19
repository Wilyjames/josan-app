// ============================================================
//  PUPITRE · PROBE dans Chromium (fenêtre P, lot P-A, clé planspiel:pupitre_probe_1218) — 390 et 1280 × clair et sombre,
//  gestes réels sur le Steuerpult entier (relevé GEN, données inventées) :
//   ① clé AN : Stufe d'un Ablauf → la Probe (Jetzt, Änderung, Gerechnet mit, Was sich ändert, la limite) AVANT tout appel ;
//      « Ja, übernehmen » → un seul appel ; Bereich, Kette, Stopp : la Probe dans leur dialogue ;
//   ② clé AUS : le clic pose directement (comme avant), aucune Probe ;
//   ③ 0 requête, 0 erreur, pas de défilement en largeur. Captures : seulement si V2_CAPTURES=<dossier>.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import Pupitre from "src/modules/planspiel1215/host/pupitre/Pupitre.jsx";
import { pupitreLesen, DOMAENEN } from "src/modules/planspiel1215/lesen/pupitre.js";
import GEN from "src/modules/planspiel1215/lesen/pupitre.gen.json";
const AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:ereignis_1217": "an", "vernetzung:kette_1217": "an", ...Object.fromEntries(DOMAENEN.map((d) => ["vernetzung:wirkung_" + d + "_1217", "an"])) };
window.__rufe = [];
const ruf = (art) => async (x) => { window.__rufe.push(art); return art === "stoppLesen" ? { gestoppt: {}, darf: true } : { ok: true, vorher: null, ...x }; };
window.__zeigen = (probe) => {
  const k = probe ? { "planspiel:pupitre_probe_1218": "an" } : {};
  _readFromFuerBank(k); schalterLeserSetzen(() => k); window.__rufe = [];
  const pult = pupitreLesen({ gen: GEN, karte: AN, ablaufStufen: { stufen: {}, darf: true }, autopilot: { plan: 2, verw: 1 }, auftraege: [] });
  const w = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(w);
  window.__root.render(h(Pupitre, { start: pult, profil: "chefin", lesen: async () => pult, regelnAn: () => true, motorAn: () => true, stoppAn: () => true,
    porten: { ablauf: ruf("ablauf"), bereich: ruf("bereich") }, motorPorten: { kette: ruf("kette") }, stoppPorten: { stoppLesen: ruf("stoppLesen"), stoppSetzen: ruf("stoppSetzen"), stoppAufheben: ruf("stoppAufheben") } }));
};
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
const GRENZE = "Kein Nachspielen: für diese Abläufe gibt es noch keinen Verlauf der letzten vier Wochen.";
async function knipsen(loc, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await loc.screenshot({ path: path.join(ZIEL, `${name}.png`) });
}
const R = '[data-anker="planspiel-pupitre.regeln"]';
const M = '[data-anker="planspiel-pupitre.motor"]';
const S = '[data-anker="planspiel-pupitre.stopp"]';
const PR = '[data-anker="planspiel-pupitre.probe"]';
const ablaufKnopf = (n) => `li.pp-zeile .pp-stufen button:not([disabled]):text-is("${n}")`;

describe("Pupitre · Probe dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Ablauf, Bereich, Kette, Stopp ; AUS · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen(true));
      await page.locator(R).waitFor();
      await page.locator(`${R} .pp-grund`).fill("Probe im Banc");
      // ① Ablauf : la Probe avant tout appel
      await page.locator(ablaufKnopf(await page.locator(ablaufKnopf(4)).count() ? 4 : 3)).first().click();
      const RP = `${R} .pp-vorschau ${PR}`;
      await page.locator(RP).waitFor();
      const t = await page.locator(RP).innerText();
      for (const w of ["Probe vor dem Übernehmen", "Jetzt", "Änderung", "Gerechnet mit", "Was sich ändert", GRENZE]) expect(t, `${wo} ${w}`).toContain(w);
      expect(await page.evaluate(() => window.__rufe.filter((x) => x !== "stoppLesen"))).toEqual([]);
      expect(await page.evaluate(breitOk), `${wo} : Probe en largeur`).toSatisfy(([a, b]) => a <= b);
      await knipsen(page.locator(`${R} .pp-vorschau`), `probe-ablauf-${wo}`);
      await page.locator(`${R} [data-geste="pupitre-maximum-ja"]`).click();
      await page.waitForFunction(() => window.__rufe.includes("ablauf"));
      expect(await page.evaluate(() => window.__rufe.filter((x) => x === "ablauf").length)).toBe(1);
      // Bereich
      await page.locator(`${R} .pp-grund`).fill("Probe im Banc");
      await page.locator(`${R} .pp-stufen[aria-label="Selbstständigkeit des Bereichs"] button:not([disabled]):text-is("4")`).click();
      await page.locator(RP).waitFor();
      expect(await page.locator(`${RP} [data-probe="aenderung"]`).innerText()).toBe("Planung: Selbstständigkeit 4 · Allein mit Einspruch");
      expect(await page.evaluate(() => window.__rufe.includes("bereich"))).toBe(false);
      await page.locator(`${R} .pp-vorschau button:text-is("Abbrechen")`).click();
      // Kette
      await page.locator(`${M} .pp-grund`).first().fill("Probe im Banc");
      await page.locator(`${M} li[data-kette] .pp-stufen button:not([disabled]):text-is("3")`).first().click();
      const MP = `${M} .pp-vorschau ${PR}`;
      await page.locator(MP).waitFor();
      expect(await page.locator(MP).innerText()).toContain(GRENZE);
      expect(await page.evaluate(() => window.__rufe.includes("kette"))).toBe(false);
      await knipsen(page.locator(`${M} .pp-vorschau`), `probe-kette-${wo}`);
      await page.locator(`${M} [data-geste="pupitre-ketten-ja"]`).click();
      await page.waitForFunction(() => window.__rufe.includes("kette"));
      // Stopp
      await page.locator(`${S} [data-geste="pupitre-stopp"]`).first().click();
      const SP = `${S} .pp-vorschau ${PR}`;
      await page.locator(SP).waitFor();
      expect(await page.locator(SP).innerText()).toContain("solange der Stopp gilt");
      await knipsen(page.locator(`${S} .pp-vorschau`), `probe-stopp-${wo}`);
      await page.locator(`${S} .pp-vorschau button:text-is("Abbrechen")`).click();
      expect(await page.evaluate(() => window.__rufe.includes("stoppSetzen"))).toBe(false);
      // ② AUS : le clic pose directement, aucune Probe
      await page.evaluate(() => window.__zeigen(false));
      await page.locator(R).waitFor();
      await page.locator(`${R} .pp-grund`).fill("Ohne Probe");
      await page.locator(ablaufKnopf(2)).first().click();
      await page.waitForFunction(() => window.__rufe.includes("ablauf"));
      expect(await page.locator(PR).count()).toBe(0);
      expect(page.anfragen, wo).toEqual([]);
      expect(page.fehler, wo).toEqual([]);
      await page.context().close();
    }, 240000);
  }
});
