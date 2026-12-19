// QUELLEN · 19.12.2026 — A42 dans Chromium : le bandeau de la Lage (le vrai composant, dans une section .v2e avec V2Stil ;
// LageVollAnsicht entière ne se groupe pas dans ce banc sur la base n-essai : « init_logic$17 », rouge préexistant du banc
// quellen-montage-1218-chromium, signalé à COORD) —
// « Widerspruch · … · Abgleich nötig » (clé fix:quellen_widerspruch_1219), à 390 et 1280, clair et sombre : les deux sources et
// leur heure, la conclusion « ausgesetzt », pas de défilement en largeur, 0 requête, 0 erreur. AUS : aucun bandeau.
// Heure FIXE (horloge Chromium figée). DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const UHR = new Date("2026-12-21T09:00:00Z");   // 21.12.2026 10:00 Berlin
const JETZT = UHR.getTime() / 60000;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto}";
const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { V2Stil } from "src/modules/v2/ansicht/Teile.jsx";
import { widerspruchBandDazu } from "src/modules/v2/quellen/WiderspruchBand.jsx";
import { lageWidersprueche } from "src/modules/v2/quellen/widerspruchLage.js";
const JETZT = ${JETZT};
const M = (iso) => Math.floor(Date.parse(iso) / 60000);
const WEEKS = [{ tag: "2026-W52", monday: "2026-12-21T12:00:00Z", blocks: [{ titles: ["Baustelle Nord"], days: [{ uhrzeit: "07:00-16:00" }, { uhrzeit: "07:00-16:00" }, {}, {}, {}, {}, {}],
  pers: [{ perDay: [{ gemeldet: "Anna Beispiel", maId: "m1" }, { gemeldet: "Anna Beispiel", maId: "m1" }] }] }] }];
const STAND = { weeks: WEEKS, antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: "m1", von: "2026-12-22", bis: "2026-12-22" }] };
const ZEITEN = { weeks: M("2026-12-21T06:30:00Z"), antraege: M("2026-12-21T08:15:00Z") };
const LESER = { profil: "einsatzleiter", gelesen: true, darf: { plan: true, antraege: true } };
window.__zeigen = (an) => {
  const K = { "concept:v2_echte_daten_1217": "an", "concept:v2_ecran_lage_1217": "an", "concept:v2_ecran_lage_voll_1218": "an", ...(an ? { "fix:quellen_widerspruch_1219": "an" } : {}) };
  _readFromFuerBank(K); schalterLeserSetzen(() => K);
  const w = lageWidersprueche({ stand: STAND, zeiten: ZEITEN, leser: LESER, jetzt: JETZT });
  const el = document.getElementById("wurzel"); if (window.__root) window.__root.unmount(); window.__root = createRoot(el);
  window.__root.render(h("section", { className: "v2e", "data-anker": "v2.lage.voll" }, h(V2Stil), h("p", null, "Lage"), widerspruchBandDazu(w)));
};
`;

let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 180000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600, timezoneId: "Europe/Berlin" });
  await ctx.clock.setFixedTime(UHR);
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

describe("A42 · Widerspruch in der Lage (Chromium)", () => {
  for (const breite of [390, 1280]) for (const dunkel of [false, true]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`AN · ${wo}`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      const page = await seite({ breite, dunkel });
      await page.evaluate(() => window.__zeigen(true));
      await page.locator('[data-anker="v2.lage.voll"] [data-v2-widerspruch]').waitFor();
      const t = await page.locator("[data-v2w-text]").allInnerTexts();
      expect(t).toEqual(["Widerspruch · Anna Beispiel · 22.12.2026: abwesend (Abwesenheiten, Stand 09:15) ≠ eingeteilt (Wochenplan, Stand 07:30) · Abgleich nötig"]);
      expect(await page.locator("[data-v2w-schluss]").getAttribute("data-folge")).toBe("ausgesetzt");
      expect(await page.locator("[data-v2w-schluss]").innerText()).toMatch(/besetzt · ausgesetzt/);
      expect(await page.locator("body").innerText()).not.toMatch(/urlaub/i);
      expect(await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]), `${wo} : pas de défilement en largeur`).toSatisfy(([a, b]) => a <= b);
      expect(page.anfragen).toEqual([]);
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }, 60000);
  }
  it("AUS : aucun bandeau", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 1280, dunkel: false });
    await page.evaluate(() => window.__zeigen(false));
    await page.locator('[data-anker="v2.lage.voll"]').waitFor();
    expect(await page.locator("[data-v2-widerspruch]").count()).toBe(0);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  }, 60000);
});
