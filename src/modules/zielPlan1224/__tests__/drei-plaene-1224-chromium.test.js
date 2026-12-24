// ZWILLING-SMART-4 · 24.12 — T4 lot 2 : la page « Ein Ziel, drei Pläne » MESURÉE dans Chromium, 1440 et 390, clair et sombre.
// DONNÉES INVENTÉES (welt4Wochen : « Testperson 001 », « Baustelle 01 »). Aucun réseau. Captures seulement si SV_CAPTURES=<dossier>.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { css } from "../../../styles.js";
import { chromiumOeffnen, buendeln } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const BUEHNE = `
import { createElement as h } from "react";
import { createRoot } from "react-dom/client";
import { _readFromFuerBank } from "src/data/backendFlag.js";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
import { welt4Wochen } from "src/modules/v2/ziel/__tests__/_welt4wochen.js";
import { DreiPlaene } from "src/modules/zielPlan1224/DreiPlaene1224.jsx";
const W = welt4Wochen({ wochen: 2 });
const STAND = { weeks: W.wochen, sd: W.stammdaten, verf: null };
window.__zeigen = (karte, rolle, ziel) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  if (window.__root) window.__root.unmount();
  window.__gewaehlt = null;
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(DreiPlaene, { stand: STAND, heute: W.von, rolle, ziel, onUebernehmen: (p) => { window.__gewaehlt = p.buchstabe; }, onWocheLaden: (m) => { window.__laden = m; } }));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:120rem;margin:0 auto}";
const ZIEL = process.env.SV_CAPTURES ? path.resolve(process.env.SV_CAPTURES) : null;
const AN = { "zwilling:ziel_drei_plaene_1224": "an" };
const BUT = { baustelle: "Baustelle X", anzahl: 3, montag: "2026-11-30" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel, karte = AN, rolle = "chefin", ziel = BUT, dsf = 1 }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: dsf, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
  const anfragen = [], fehler = [];
  await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 200)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([k, r, z]) => window.__zeigen(k, r, z), [karte, rolle, ziel]);
  return { page, ctx, anfragen, fehler };
}
const bild = async (page, name) => { if (!ZIEL) return; fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true }); };

describe("zwilling:ziel_drei_plaene_1224 · la page · Chromium", () => {
  it("clé éteinte : rien n'est rendu", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 1440, dunkel: false, karte: {} });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.getElementById("wurzel").innerHTML)).toBe("");
    await ctx.close();
  }, 120000);

  for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
    it(`trois plans · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
      if (!c.browser) return t.skip(c.grund);
      const { page, ctx, anfragen, fehler } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1 });
      await page.waitForSelector('[data-plan="C"]', { timeout: 60000 });
      await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
      const m = await page.evaluate(() => {
        const q = (s) => [...document.querySelectorAll(s)], box = (e) => e.getBoundingClientRect();
        const plaene = q(".zp-plan").map(box);
        return { quer: document.documentElement.scrollWidth - document.documentElement.clientWidth, n: plaene.length,
          nebeneinander: plaene.length === 3 && Math.abs(plaene[0].top - plaene[2].top) < 2, untereinander: plaene.length === 3 && plaene[1].top >= plaene[0].bottom,
          titel: document.querySelector("[data-ziel-titel]").textContent, satz: document.querySelector("[data-ziel-satz]").textContent,
          knoepfeKlein: q(".zp button").filter((b) => b.getClientRects().length && (box(b).height < 36)).length, voll: q(".zp .v2e-knopf[data-haupt]").filter((b) => b.getClientRects().length).length,
          kosten: q("[data-kosten]").length, namen: q(".zp-leute").length, hoehe: document.documentElement.scrollHeight };
      });
      expect(fehler).toEqual([]); expect(anfragen).toEqual([]);
      expect(m.quer, "aucun défilement en largeur").toBeLessThanOrEqual(0);
      expect(m.n).toBe(3);
      expect(breite >= 1000 ? m.nebeneinander : m.untereinander, "A, B, C côte à côte au bureau, l'un sous l'autre au téléphone").toBe(true);
      expect(m.titel).toBe("Baustelle X · KW 49 · 3 Personen je Schicht");
      expect(m.satz).toBe("Drei Pläne für Baustelle X, KW 49: 3 Personen je Schicht, 5 Schichten.");
      expect(m.knoepfeKlein, "cibles d'au moins 36 px").toBe(0);
      expect(m.voll, "aucun bouton plein avant le choix").toBe(0);
      expect(m.kosten, "chefin : la ligne Kosten sur chaque plan").toBe(3);
      await bild(page, `drei-plaene-${breite}-${dunkel ? "dunkel" : "hell"}`);
      //  un choix : un seul bouton plein, et il remet le plan choisi
      await page.click('[data-plan-wahl="B"]');
      expect(await page.evaluate(() => [...document.querySelectorAll(".zp .v2e-knopf[data-haupt]")].length)).toBe(1);
      expect(await page.getAttribute('[data-plan="B"]', "data-gewaehlt")).toBe("");
      await page.click('[data-plan="B"] [data-plan-tage] summary');
      const leute = await page.evaluate(() => [...document.querySelectorAll('[data-plan="B"] .zp-tag')].map((x) => x.textContent));
      expect(leute).toHaveLength(5); expect(leute[0]).toMatch(/Testperson \d{3}/);
      await bild(page, `drei-plaene-${breite}-${dunkel ? "dunkel" : "hell"}-gewaehlt`);
      await page.click("[data-plan-uebernehmen]");
      expect(await page.evaluate(() => window.__gewaehlt)).toBe("B");
      await ctx.close();
    }, 180000);
  }

  it("sans le droit des montants : aucune ligne Kosten", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 1440, dunkel: false, rolle: "einsatzleiter", ziel: { ...BUT, anzahl: 6 } });
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    expect(await page.evaluate(() => document.querySelectorAll(".zp-plan").length)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.querySelectorAll("[data-kosten]").length)).toBe(0);
    expect(await page.evaluate(() => document.body.textContent.includes("€"))).toBe(false);
    await ctx.close();
  }, 180000);

  it("le but se change par boutons : un jour de moins, le calcul repart ; une semaine non chargée se dit, avec « Woche laden »", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 390, dunkel: false });
    await page.waitForSelector(".v2e-karte[aria-busy=false]", { timeout: 60000 });
    await page.click("[data-ziel-aendern] summary");
    await bild(page, "drei-plaene-390-hell-ziel");
    await page.click('[data-ziel-tag="4"]');
    await page.waitForFunction(() => { const s = document.querySelector("[data-ziel-satz]"); return s && /4 Schichten/.test(s.textContent) && document.querySelector(".v2e-karte[aria-busy=false]"); }, null, { timeout: 60000 });
    await page.click("[data-ziel-aendern] summary");
    await page.click('[data-ziel-woche="+"]');
    await page.waitForSelector("[data-nicht-geladen]", { timeout: 60000 });
    expect(await page.textContent("[data-nicht-geladen] p")).toBe("Der Wochenplan der KW 50 (07.12.2026 bis 13.12.2026) ist noch nicht geladen.");
    await page.click("[data-woche-laden]");
    expect(await page.evaluate(() => window.__laden)).toBe("2026-12-07");
    await ctx.close();
  }, 180000);
});
