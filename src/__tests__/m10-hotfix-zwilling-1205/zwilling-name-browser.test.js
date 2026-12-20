// ============================================================
//  HOTFIX 05.12 « Digitaler Zwilling » (clé ui:ressort_zwilling_1205) MESURÉ dans Chromium : le vrai écran
//  « Tagesberichte · Team » sous la vraie bande du Ressort et la vraie feuille (scène browser/zwilling.jsx, démo de la
//  maison, données inventées, aucun réseau), toutes les clés d'onglet allumées.
//   ① clé AN, 390 et 1280, clair et sombre : la bande dit « Digitaler Zwilling » et sa phrase ; UNE rangée (tous les
//      Bereiche sur la même ligne), dans l'ordre Übersicht … Einstellungen ; aucun débord horizontal de la page ;
//   ② clé AUS : la bande d'hier (« Tagesberichte · Team », l'ordre et les noms d'hier) ;
//   ③ repli sans la bande (ui:entete_alle_1123 éteinte) : la ligne de titre et les onglets de l'écran suivent la clé ;
//   ④ un clic sur « Berichte » ouvre le même écran que « Lesen » hier (data-panel="lesen").
//  R17_CAPTURES=<dossier> : les captures de la porte visuelle (aucune n'est commitée).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SEITE = "/src/__tests__/m10-hotfix-zwilling-1205/browser/zwilling.html";
const JETZT = new Date("2026-11-26T11:00:00+01:00");
const CAPTURES = process.env.R17_CAPTURES || "";
const NEU = ["Übersicht", "Kalender", "Berichte", "Offene Berichte", "Abläufe", "Aufträge", "Vertretung", "Ziele", "Lernen", "Einstellungen"];
const HIER = ["Cockpit", "Kalender", "Lesen", "Vertretung", "Aufträge", "Abläufe", "Ziele", "Stand", "Lernen", "Stamm"];
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false }, optimizeDeps: { noDiscovery: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 120000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

async function seite(query, breite) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 }, ...(CAPTURES ? { deviceScaleFactor: 2 } : {}) });
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" ? r.continue() : r.abort(); });
  await page.clock.setFixedTime(JETZT);
  await page.goto(basis + SEITE + "?" + query);
  await page.waitForSelector(".tb-modul", { timeout: 90000 });
  await page.waitForTimeout(600);
  return page;
}
const band = (page) => page.evaluate(() => {
  const z = document.querySelector("section.zentrale");
  const g = z ? [...z.querySelectorAll(".zentrale-glied")] : [];
  const t = (e) => (e ? e.textContent.trim() : "");
  return {
    da: !!z, titel: t(z && z.querySelector(".zentrale-titel")), text: t(z),
    namen: g.map((x) => t(x.querySelector(".zentrale-glied-t")) || t(x)),
    zeilen: new Set(g.map((x) => Math.round(x.getBoundingClientRect().top))).size,
    scroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});

describe("hotfix Digitaler Zwilling · porte visuelle", () => {
  for (const z of ["an", "aus"]) for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    it(`${z === "an" ? "① AN" : "② AUS"} · ${breite} · ${dunkel ? "sombre" : "clair"}`, async () => {
      const page = await seite((z === "an" ? "z=an" : "") + (dunkel ? "&dark=1" : ""), breite);
      const m = await band(page);
      if (CAPTURES) await page.screenshot({ path: `${CAPTURES}/${z}-${breite}-${dunkel ? "dunkel" : "hell"}.png` });
      await page.close();
      expect(m.da).toBe(true);
      expect(m.zeilen).toBe(1);
      expect(m.scroll).toBeLessThanOrEqual(0);
      if (z === "an") {
        expect(m.titel).toBe("Digitaler Zwilling");
        expect(m.text).toContain("Der Betrieb als lebendes Modell: Abläufe, Ziele, Vertretung, Lernen.");
        expect(m.text).not.toContain("Tagesberichte · Team");
        for (let i = 0; i < NEU.length; i++) expect(m.namen[i], `Bereich ${i + 1}`).toMatch(new RegExp("^" + NEU[i]));
      } else {
        expect(m.titel).toBe("Tagesberichte · Team");
        for (let i = 0; i < HIER.length; i++) expect(m.namen[i], `Bereich ${i + 1}`).toMatch(new RegExp("^" + HIER[i]));
      }
    }, 180000);
  }

  it("③ repli sans la bande : la ligne de titre et les onglets de l'écran suivent la clé", async () => {
    const an = await seite("z=an&band=aus", 1280);
    const mAn = await an.evaluate(() => ({ titel: (document.querySelector("[data-anker='tagesbericht.team.titel'] strong") || {}).textContent,
      reiter: [...document.querySelectorAll(".tb-werkzeug [data-reiter]")].map((b) => b.textContent.trim()) }));
    if (CAPTURES) await an.screenshot({ path: `${CAPTURES}/an-1280-hell-ohne-band.png` });
    await an.close();
    const aus = await seite("band=aus", 1280);
    const mAus = await aus.evaluate(() => ({ titel: (document.querySelector("[data-anker='tagesbericht.team.titel'] strong") || {}).textContent }));
    await aus.close();
    expect(mAn.titel).toBe("Digitaler Zwilling");
    expect(mAn.reiter).toEqual(NEU);
    expect(mAus.titel).toBe("Tagesberichte · Team");
  }, 180000);

  it("④ « Berichte » ouvre l'écran de lecture (même key, même panneau qu'hier)", async () => {
    const page = await seite("z=an&band=aus", 1280);
    await page.click(".tb-werkzeug [data-reiter='lesen']");
    await page.waitForTimeout(300);
    const panel = await page.evaluate(() => (document.querySelector("[role=tabpanel]") || {}).dataset?.panel);
    await page.close();
    expect(panel).toBe("lesen");
  }, 180000);
});
