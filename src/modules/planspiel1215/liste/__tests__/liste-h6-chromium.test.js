// ============================================================
//  FENÊTRE P · H6 — la Liste montée comme le fait host/appDaten.jsx (sa ligne recopiée ; le câblage réel : liste-h6-appdaten), dans Chromium (390 et 1280 × clair et sombre) :
//   ① clé planspiel:liste_1218 AUS : appDatenLaden ne pose rien ; le conteneur de la ville reste celui d'hier, à l'octet ;
//   ② AN, profil du bureau : la bascule Karte | Liste apparaît au-dessus de la ville ; « Liste » cache la ville et montre la
//      liste remplie par les lectures d'appDaten (app.lesen) ; « Karte » rend la ville ; une 2e lecture ne pose pas de 2e couche ;
//   ③ onglet refermé puis rouvert : une seule couche, dans le nouveau conteneur ;
//   0 requête réseau, 0 erreur, pas de défilement en largeur. Captures : seulement si V2_CAPTURES=<dossier>.
//  Ville INVENTÉE (window.PL_APP / PL / PL_SEITE), aucun nom réel.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto}.tor{background:#08121B;border-radius:1.25rem;padding:.375rem}.stadt{height:12rem;border-radius:1rem;background:#0B1722;color:#B9CEDC;display:grid;place-items:center}";
const BUEHNE = `
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { listeAn } from "src/modules/planspiel1215/liste/tor.js";
import * as SCHICHT from "src/modules/planspiel1215/liste/schicht.js";   // l'import() d'appDaten, rendu statique pour le banc (un seul morceau)
import { lesenSignale } from "src/modules/planspiel1215/lesen/signale.js";
import { lesenAblaeufe } from "src/modules/planspiel1215/lesen/ablaeufe.js";
import { KATALOG_1217 } from "src/modules/planspiel1215/lesen/katalog1217.js";
window.__offen = [];
window.__woche = "2026-12-14";
window.PL = { bauWoche: (m) => { if (m === undefined) return window.__woche; window.__woche = m; return m; }, ids: () => [], info: () => null };
window.PL_SEITE = { innen: (id) => { window.__offen.push("innen:" + id); return true; }, oeffne: (id) => window.__offen.push("fiche:" + id), stand: () => ({ spielt: false }) };
let HALTER = null;
/** comme PlanspielTor (un conteneur [data-anker] neuf à chaque ouverture, la MÊME ville .ps1215 dedans), puis la ligne H6
 *  d'appDaten.jsx (sa ligne de montage), recopiée telle quelle : la clé lue par schalterAn, l'import de schicht.js, l'appel. */
window.__oeffnen = async (an, profil) => {
  const KARTE = an ? { "planspiel:liste_1218": "an" } : {}; _readFromFuerBank(KARTE); schalterLeserSetzen(() => KARTE);
  const app = window.PL_APP || (window.PL_APP = {});
  app.lesen = { ablaeufe: lesenAblaeufe({ verteilung: KATALOG_1217 }, { profil, heute: "2026-12-18" }), signale: lesenSignale({}, { profil, heute: "2026-12-18" }) };   // ce qu'appDaten pose (alleLesen)
  app.gelesenAm = "2026-12-18T21:40:00Z"; app._heute = "2026-12-18";
  const w = document.getElementById("wurzel");
  if (!HALTER) { HALTER = document.createElement("div"); HALTER.className = "ps1215 stadt"; HALTER.setAttribute("data-anker", "stadt"); HALTER.textContent = "Karte der Stadt"; }
  w.innerHTML = '<div class="tor"><div class="ps1215-platz" data-anker="planspiel-1215"></div></div>';
  w.querySelector('[data-anker="planspiel-1215"]').appendChild(HALTER);
  // --- appDaten.jsx, ligne de montage ---
  if (listeAn((k) => KARTE[k] === "an") && typeof document !== "undefined") { const s = document.querySelector(".ps1215"); if (app._liste && !app._liste.el.isConnected) { app._liste.abbauen(); app._liste = null; } if (s && s.parentNode && !app._liste) await Promise.resolve(SCHICHT).then((m) => { if (!app._liste && s.isConnected) app._liste = m.listeSchichtSetzen(s.parentNode, { profil, stadt: s }); }, () => {}); }
  await new Promise((r) => setTimeout(r, 50));
  return { liste: !!app._liste, signale: (app.lesen.signale.eintraege || []).length };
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
async function knipsen(page, name) {
  if (!ZIEL) return;
  fs.mkdirSync(ZIEL, { recursive: true });
  await page.locator("#wurzel").screenshot({ path: path.join(ZIEL, `${name}.png`) });
}
const L = '[data-anker="planspiel-liste"]';
const BAND = '[data-anker="planspiel-liste.band"]';
const VORHER = '<div class="tor"><div class="ps1215-platz" data-anker="planspiel-1215"><div class="ps1215 stadt" data-anker="stadt">Karte der Stadt</div></div></div>';

describe("Planspiel · Liste montée par appDaten (H6) dans Chromium", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`AUS rien ; AN bureau : bascule, liste remplie, une seule couche, réouverture · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      // ① AUS
      expect((await page.evaluate(() => window.__oeffnen(false, "chefin"))).liste).toBe(false);
      expect(await page.locator("#wurzel").innerHTML()).toBe(VORHER);
      // ② AN, profil du bureau
      for (const profil of ["chefin", "verwaltung"]) {
        const r = await page.evaluate((p) => window.__oeffnen(true, p), profil);
        expect([profil, r.liste, r.signale > 0]).toEqual([profil, true, true]);
        await page.locator(BAND).waitFor();
        expect(await page.locator("[data-ps-liste-schicht]").count()).toBe(1);
        expect(await page.locator('[data-anker="planspiel-1215"] > :first-child').getAttribute("data-ps-liste-schicht")).toBe("");
      }
      await knipsen(page, `h6-karte-${wo}`);
      await page.getByRole("button", { name: "Liste", exact: true }).click();
      await page.locator(L).waitFor();
      expect(await page.locator('[data-anker="stadt"]').isVisible()).toBe(false);
      expect(await page.locator(`${L} .pl-zeile`).count()).toBeGreaterThan(0);
      await knipsen(page, `h6-liste-${wo}`);
      expect(await page.evaluate(breitOk).then(([s, w]) => s <= w)).toBe(true);
      await page.getByRole("button", { name: "Karte", exact: true }).click();
      await page.locator('[data-anker="stadt"]').waitFor({ state: "visible" });
      // ③ onglet refermé puis rouvert : une seule couche, dans le nouveau conteneur
      await page.evaluate(() => window.__oeffnen(true, "chefin"));
      expect(await page.locator("[data-ps-liste-schicht]").count()).toBe(1);
      expect(page.fehler).toEqual([]);
      expect(page.anfragen).toEqual([]);
      await page.context().close();
    }, 120000);
  }
});

describe("la ligne recopiée est celle d'appDaten.jsx", () => {
  it("même garde, même appel", () => {
    const a = fs.readFileSync(path.resolve(__dirname, "../../host/appDaten.jsx"), "utf8");
    expect(a).toContain('if (s && s.parentNode && !app._liste) import("../liste/schicht.js").then((m) => { if (!app._liste && s.isConnected) app._liste = m.listeSchichtSetzen(s.parentNode, { profil, stadt: s }); }, () => {});');
    expect(a).toContain('const s = document.querySelector(".ps1215"); if (app._liste && !app._liste.el.isConnected) { app._liste.abbauen(); app._liste = null; }');
  });
});
