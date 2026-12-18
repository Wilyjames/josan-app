// ============================================================
//  V2 · LOT C dans Chromium — les VRAIS composants (V2WochenplanBand, V2Dossier), clés wochenplan + dossier + warum AN,
//  390 et 1280, clair et sombre, servis depuis une adresse (pour lire le lien dans l'adresse) :
//   ① Wochenplan → toucher B → « Im Dossier ansehen » → « Warum? » sur B (même id que le plan) → « Was hängt davon ab? » X :
//      A et B avec les ids du plan → « Dossier schließen » : B toujours choisi, la même position de lecture, le focus sur B ;
//   ② le lien profond dans l'adresse ouvre le dossier sur B ; ③ un lien périmé : le bandeau et le résumé des changements,
//      « Aktuelle Version öffnen » le retire ; ④ « zur Quelle » appelle la navigation de l'hôte avec le contexte ;
//   ⑤ aucune requête, aucune erreur, pas de défilement en largeur.
//  Captures : seulement si WARUM_CAPTURES=<dossier> (docs/v2-1217/warum/captures). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../../styles.js";
import { chromiumOeffnen } from "../../../../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { referenzVerdikte } from "../../tranche172.js";
import { linkBauen } from "../link.js";
import { anschlussVon, STAND_PRAEFIX } from "../link.js";

async function buendeln(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = fs.mkdtempSync(path.join(process.cwd(), "node_modules", ".v2-warum-"));
  const eingang = path.join(dir, "eingang.jsx");
  fs.writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  try {
    const b = await rolldown({
      input: eingang,
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [{ name: "leer", resolveId(id, _von, extra) { return extra && extra.kind === "dynamic-import" ? { id, external: true } : null; },
        load(id) { return /\.css$/.test(id) ? { code: "export default ''", moduleType: "js" } : null; } }],
      logLevel: "silent",
    });
    const { output } = await b.generate({ format: "iife", codeSplitting: false });
    return output[0].code;
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:80rem;margin:0 auto;display:flex;flex-direction:column;gap:1rem}#fuell{height:60rem;border:1px dashed var(--linie);border-radius:1rem;display:flex;align-items:center;justify-content:center;color:var(--tx-muted)}";
const BUEHNE = `
import { createElement as h, Fragment } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2WochenplanBand } from "src/modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "src/modules/v2/ansicht/V2Dossier.jsx";
const karte = { "concept:v2_ecran_wochenplan_1217": "an", "concept:v2_ecran_dossier_1217": "an", "concept:v2_ecran_warum_1218": "an" };
_readFromFuerBank(karte); schalterLeserSetzen(() => karte);
window.__geh = [];
window.__zeigen = (ansicht) => {
  const w = document.getElementById("wurzel");
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(w);
  window.__root.render(ansicht === "dossier-gehzu"
    ? h(V2Dossier, { schicht: "A", onGehZu: (z) => window.__geh.push(z) })
    : h(Fragment, null, h("div", { id: "fuell" }, "Wochenplan (oben, erfunden)"), h(V2WochenplanBand, null)));
};
`;

const ZIEL = process.env.WARUM_CAPTURES ? path.resolve(process.env.WARUM_CAPTURES) : null;
const [VA, VB] = referenzVerdikte();
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel, suche = "", vorher = null }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 1 });
  const anfragen = [];
  const html = `<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`;
  await ctx.route(/^https?:\/\//, (r) => {
    const u = r.request().url();
    if (u.startsWith("https://app.invalid/")) return r.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html });
    anfragen.push(u); return r.abort();
  });
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => { const t = String(e && e.message); if (!/^Failed to resolve module specifier /.test(t)) fehler.push(t); });
  await page.goto(`https://app.invalid/${suche}`);
  if (vorher) await page.evaluate(vorher.f, vorher.arg);
  await page.addScriptTag({ content: skript });
  page.fehler = fehler; page.anfragen = anfragen;
  return page;
}
const breit = (page) => page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
async function knipsen(page, name, sel) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.locator(sel).screenshot({ path: path.join(ZIEL, `${name}.png`) });
}

describe("V2 · Lot C dans Chromium (clés AN)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`Wochenplan → Warum → zurück, lien profond, lien périmé, zur Quelle · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      // ① l'aller-retour
      let page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen("wochenplan"));
      const chipB = page.locator('tr[data-baustelle="B"] .v2e-vd');
      await chipB.scrollIntoViewIfNeeded();
      await chipB.click();
      expect(await chipB.getAttribute("data-verdikt-id")).toBe(VB.id);
      const knopf = page.locator('[data-geste="v2-dossier"]');
      await knopf.scrollIntoViewIfNeeded();
      const vorY = await page.evaluate(() => window.scrollY);   // la position de lecture au moment du départ
      expect(vorY, `${wo} : la bande est sous le pli`).toBeGreaterThan(100);
      await knopf.click();
      const warum = page.locator('[data-anker="v2.warum"]');
      await warum.waitFor();
      expect(await warum.getAttribute("data-schicht"), `${wo} : la Schicht touchée`).toBe(VB.id);
      expect(await page.locator('[data-warum-baustelle="B"]').getAttribute("aria-pressed")).toBe("true");
      for (const z of ["geprueft", "offen", "unbekannt"]) expect(await page.locator(`[data-bedingungen="${z}"] li`).count(), `${wo} · ${z}`).toBeGreaterThan(0);
      await page.locator('[data-person="X"]').click();
      expect(await page.locator("[data-haengt-ab] li[data-schicht]").evaluateAll((l) => l.map((x) => x.getAttribute("data-schicht"))), `${wo} : mêmes ids que le plan`).toEqual([VA.id, VB.id]);
      await page.locator("[data-nachweis] summary").click();
      expect(await page.locator(breite < 700 ? "[data-nachweis-karte]" : "[data-tabelle=\"nachweis\"] tbody tr").count()).toBe(2);
      const [sw, iw] = await breit(page); expect(sw, `${wo} : pas de défilement en largeur`).toBeLessThanOrEqual(iw);
      await knipsen(page, `warum-${wo}`, '[data-anker="v2.warum"]');
      await page.locator('[data-anker="v2.dossier.172"] button', { hasText: "Dossier schließen" }).click();   // fermer le dossier = revenir au plan, à la même place
      await page.waitForFunction(() => !document.querySelector('[data-anker="v2.warum"]'));
      await page.waitForFunction((y) => Math.abs(window.scrollY - y) < 4, vorY);
      expect(await chipB.getAttribute("aria-expanded"), `${wo} : B toujours choisi`).toBe("true");
      await page.waitForFunction((id) => document.activeElement && document.activeElement.getAttribute("data-verdikt-id") === id, VB.id);   // le focus revient sur B
      expect(await page.evaluate(() => window.scrollY), `${wo} : la même position de lecture`).toBeGreaterThan(100);
      expect(page.fehler, wo).toEqual([]); expect(page.anfragen, wo).toEqual([]);
      await page.context().close();
      // ② le lien profond
      page = await seite({ breite, dunkel, suche: linkBauen({ tag: "2026-12-14", baustelle: "B", schicht: VB.id }) });
      await page.evaluate(() => window.__zeigen("wochenplan"));
      await page.locator('[data-anker="v2.warum"]').waitFor();
      expect(await page.locator('[data-anker="v2.warum"]').getAttribute("data-schicht")).toBe(VB.id);
      expect(await page.locator("[data-veraltet]").count()).toBe(0);
      await page.context().close();
      // ③ le lien périmé (l'instantané d'un monde où B commençait une heure plus tard et X n'avait plus SA)
      const alt = anschlussVon({ szenario: "normal", mitY: false });
      alt.eingabe.ressourcen = alt.eingabe.ressourcen.map((x) => (x.id === "X" ? { ...x, eigenschaften: { ...x.eigenschaften, funktionen: { SI: x.eigenschaften.funktionen.SI } } } : x));
      alt.eingabe.bedarfe = alt.eingabe.bedarfe.map((b) => (b.engagementId === "B" ? { ...b, segment: { von: b.segment.von + 60, bis: b.segment.bis } } : b));
      page = await seite({ breite, dunkel, suche: `?v2dossier=1&tag=2026-12-14&baustelle=B&schicht=${VB.id}&sz=normal&y=0&v=0123456789abcdef`,
        vorher: { f: ([k, v]) => sessionStorage.setItem(k, v), arg: [`${STAND_PRAEFIX}0123456789abcdef`, JSON.stringify(alt)] } });
      await page.evaluate(() => window.__zeigen("wochenplan"));
      const band = page.locator("[data-veraltet]");
      await band.waitFor();
      expect(await page.locator("[data-aenderungen] li").allInnerTexts()).toEqual(["Baustelle B: Uhrzeit", "Person X: geändert"]);
      await knipsen(page, `warum-veraltet-${wo}`, "[data-veraltet]");
      await page.locator('[data-geste="v2-aktuelle-version"]').click();
      await page.waitForFunction(() => !document.querySelector("[data-veraltet]"));
      expect(page.fehler, wo).toEqual([]); expect(page.anfragen, wo).toEqual([]);
      await page.context().close();
      // ④ zur Quelle
      page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen("dossier-gehzu"));
      await page.locator('[data-bedingungen="offen"] [data-geste="v2-zur-quelle"]').first().click();
      expect(await page.evaluate(() => window.__geh)).toEqual([{ view: "plan", anker: null, kontext: { tag: "2026-12-14", baustelle: "A", schicht: VA.id } }]);
      await page.context().close();
    }, 180000);
  }
});
