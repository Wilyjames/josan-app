// ZWILLING-SMART-4 · 24.12 — T6 lot 7 : la page « Das habe ich gelernt » MESURÉE dans Chromium, 1440 et 390, clair et sombre.
// DONNÉES INVENTÉES (« Kunde 01 », « Baustelle 01 »). Aucun réseau. Captures seulement si SV_CAPTURES=<dossier>.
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
import { gedaechtnisLeserNeu } from "src/lib/gedaechtnisEins1224/lesen.js";
import { Gelernt } from "src/modules/gedaechtnisEins1224/Gelernt1224.jsx";
import { GelerntTuer } from "src/modules/gedaechtnisEins1224/GelerntTuer.jsx";
const D1 = { bs: [{ n: "Baustelle 01" }, { n: "Baustelle 02" }] };
const GED = { g: { bs: [[0, 10, 3], [1, 8, 2]], nacht: [6, 2], tag: [20, 1], mehrfachZahl: 2, mv: 12, sp: 5 } };
const ENT = { tage: 14, absagen8: 6, gruende: [["anfahrt", "Anfahrt", 4], ["nacht", "keine Nachtschicht", 2]], wahlen: [
  { id: "1", titel: "Schicht neu besetzt", um: "2026-12-22T09:00:00Z", wirkung: "Verlorene Stunden: 12 Std. → 4 Std., also 8 Std. weniger", zurueck: null },
  { id: "2", titel: "Schicht neu besetzt", um: "2026-12-20T09:00:00Z", wirkung: null, zurueck: { um: "2026-12-21T09:00:00Z" } },
  { id: "3", titel: "Unterkunft gewählt", um: "2026-12-19T09:00:00Z", wirkung: null, zurueck: null } ] };
window.__welt = (karte, { darf = true, stadt = true, faellt = false } = {}) => {
  _readFromFuerBank(karte); schalterLeserSetzen(() => karte);
  const z = { lesungen: 0, zu: [], lehren: [
    { id: "l1", text: "Der Kontakt in der Nacht ist nicht immer der Unterzeichner", bereich: "ln", geltung: { kunde: "Kunde 01" }, autorRolle: "Teamleitung", am: "2026-12-01T08:00:00Z", ereignisse: [] },
    { id: "l3", text: "Für diese Art Baustelle zwei Funkgeräte mehr einplanen", bereich: "material", geltung: { art: "Gleisbau" }, autorRolle: "Geschäftsführung", am: "2026-12-10T08:00:00Z", ereignisse: [] },
    { id: "l2", text: "Schlüssel liegt beim Pförtner", bereich: "unterkunft", geltung: {}, autorRolle: "Geschäftsführung", am: "2026-11-20T08:00:00Z", ereignisse: [{ art: "geschlossen", am: "2026-12-02T08:00:00Z", grund: "gilt nicht mehr", rang: 1 }] } ],
    wily: [{ familie: "Stunden", nein: 3 }] };
  window.__z = z;
  const leser = gedaechtnisLeserNeu({ wer: () => "konto-1", jetzt: () => Date.now(), lehren: async () => { z.lesungen++; return z.lehren; },
    stadt: async () => { if (faellt) throw new Error("aus"); return stadt ? { D1, ged: GED, entschieden: ENT } : undefined; }, wily: async () => z.wily, plan: () => undefined, darfKorrigieren: async () => darf,
    lehreSchliessen: async (a) => { z.zu.push(a); z.lehren = z.lehren.map((l) => (l.id === a.id ? { ...l, ereignisse: [...l.ereignisse, { art: "geschlossen", am: "2026-12-24T08:00:00Z", grund: a.grund, rang: 9 }] } : l)); return { art: "geschlossen" }; },
    lehreOeffnen: async (a) => { z.zu.push(a); return { art: "wiedergeoeffnet" }; }, wilyZurueck: async (a) => { z.zu.push(a); z.wily = []; return []; } });
  if (window.__root) window.__root.unmount();
  window.__root = createRoot(document.getElementById("wurzel"));
  window.__root.render(h(window.__tuer ? GelerntTuer : Gelernt, { profil: "chefin", drole: "chefin", leser }));
};
`;
const SCHRIFT = "html,body{margin:0;font-family:var(--jf);background:var(--grund)}#wurzel{padding:1rem;max-width:56rem;margin:0 auto}";
const ZIEL = process.env.SV_CAPTURES ? path.resolve(process.env.SV_CAPTURES) : null;
const AN = { "zwilling:ein_gedaechtnis_1224": "an" };
let c, skript;
beforeAll(async () => { c = await chromiumOeffnen(); if (c.browser) skript = await buendeln(BUEHNE); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, dunkel, karte = AN, welt = {}, dsf = 1 }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: dsf, timezoneId: "Europe/Berlin", reducedMotion: "reduce" });
  const anfragen = [], fehler = [];
  await ctx.route(/^(https?|wss?):\/\//, (r) => { anfragen.push(r.request().url()); return r.abort(); });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => fehler.push(String(e && e.message).slice(0, 200)));
  await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
  await page.addScriptTag({ content: skript });
  await page.evaluate(([k, w]) => window.__welt(k, w), [karte, welt]);
  return { page, ctx, anfragen, fehler };
}
const bild = async (page, name) => { if (!ZIEL) return; fs.mkdirSync(ZIEL, { recursive: true }); await page.screenshot({ path: path.join(ZIEL, `${name}.png`), fullPage: true }); };

describe("zwilling:ein_gedaechtnis_1224 · « Das habe ich gelernt » · Chromium", () => {
  it("clé éteinte : rien n'est rendu, rien n'est lu", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 1440, dunkel: false, karte: {} });
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => [document.getElementById("wurzel").innerHTML, window.__z.lesungen])).toEqual(["", 0]);
    await ctx.close();
  }, 120000);

  for (const breite of [1440, 390]) for (const dunkel of [false, true]) {
    it(`la liste · ${breite} · ${dunkel ? "sombre" : "clair"}`, async (t) => {
      if (!c.browser) return t.skip(c.grund);
      const { page, ctx, anfragen, fehler } = await seite({ breite, dunkel, dsf: ZIEL ? 2 : 1 });
      await page.waitForSelector("[data-zahl]", { timeout: 60000 });
      const m = await page.evaluate(() => {
        const q = (s) => [...document.querySelectorAll(s)], box = (e) => e.getBoundingClientRect();
        return { quer: document.documentElement.scrollWidth - document.documentElement.clientWidth, zahl: document.querySelector("[data-zahl]").textContent, satz: document.querySelector("[data-satz]").textContent,
          gruppen: q("[data-gruppe]").map((g) => [g.dataset.gruppe, g.querySelector("h4 span").textContent]), zeilen: q('.gl-zeile[data-zaehlt="ja"]').length,
          klein: q(".gl button").filter((b) => b.getClientRects().length && box(b).height < 44).length, voll: q(".gl .v2e-knopf[data-haupt]").filter((b) => b.getClientRects().length).length, korr: q("[data-korr]").filter((b) => !b.closest("details:not([open])")).map((b) => b.dataset.korr) };
      });
      expect(fehler).toEqual([]); expect(anfragen).toEqual([]);
      expect(m.quer, "aucun défilement en largeur").toBeLessThanOrEqual(0);
      expect(m.zahl).toBe("12"); expect(m.satz).toBe("12 Sachen gelernt.");
      expect(m.gruppen).toEqual([["erfahrung", "2"], ["entscheidung", "2"], ["antworten", "7"], ["wily", "1"]]);
      expect(m.zeilen, "le nombre de la tête est le nombre de lignes comptées").toBe(12);
      expect(m.klein, "cibles d'au moins 44 px").toBe(0);
      expect(m.voll, "aucun bouton plein avant un geste").toBe(0);
      expect(m.korr).toEqual(["lehre_schliessen", "lehre_schliessen", "wily_zuruecksetzen"]);
      await bild(page, `gelernt-${breite}-${dunkel ? "dunkel" : "hell"}`);
      if (breite === 1440 ? !dunkel : dunkel) {
        // corriger : un motif, un seul bouton plein ; la liste relue a une ligne de moins
        await page.click('[data-eintrag="lehre:l1"] [data-korr]');
        expect(await page.evaluate(() => [document.querySelectorAll(".gl .v2e-knopf[data-haupt]").length, document.querySelector("[data-ja]").disabled])).toEqual([1, true]);
        await page.fill("[data-grund]", "Der Kunde hat einen festen Ansprechpartner");
        await bild(page, `gelernt-${breite}-${dunkel ? "dunkel" : "hell"}-korrigieren`);
        await page.click("[data-ja]");
        await page.waitForSelector("[data-ok]", { timeout: 20000 });
        await expect.poll(() => page.evaluate(() => [document.querySelector("[data-zahl]").textContent, document.querySelector("[data-ok]").textContent, window.__z.zu, document.querySelectorAll("[data-zu] .gl-zeile").length]), { timeout: 20000 })
          .toEqual(["11", "Lehre geschlossen.", [{ id: "l1", grund: "Der Kunde hat einen festen Ansprechpartner" }], 2]);
        await bild(page, `gelernt-${breite}-${dunkel ? "dunkel" : "hell"}-korrigiert`);
      }
      await ctx.close();
    }, 180000);
  }

  it("sans le droit « erfahrung » : lisible, les Lehren sans bouton ; sans la ville : pas demandée, pas « nicht gelesen »", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 390, dunkel: false, welt: { darf: false, stadt: false } });
    await page.waitForSelector("[data-zahl]", { timeout: 60000 });
    expect(await page.evaluate(() => [document.querySelector("[data-satz]").textContent, [...document.querySelectorAll("[data-gruppe]")].map((g) => g.dataset.gruppe), [...document.querySelectorAll("[data-korr]")].map((b) => b.dataset.korr)]))
      .toEqual(["3 Sachen gelernt.", ["erfahrung", "wily"], ["wily_zuruecksetzen"]]);
    await ctx.close();
  }, 120000);

  it("la porte : une ligne, le même nombre que la page ; un toucher ouvre, un second referme ; après une correction la ligne suit", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    for (const [breite, dunkel] of [[1440, false], [390, true]]) {
      const ctx = await c.browser.newContext({ viewport: { width: breite, height: 844 }, deviceScaleFactor: ZIEL ? 2 : 1, reducedMotion: "reduce" }), page = await ctx.newPage();
      await page.setContent(`<!doctype html><html lang="de" data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div id="wurzel"></div></body></html>`);
      await page.addScriptTag({ content: skript });
      await page.evaluate((k) => { window.__tuer = true; window.__welt(k, {}); }, AN);
      await page.waitForSelector("[data-tuer-satz]", { timeout: 60000 });
      expect(await page.evaluate(() => [document.querySelector("[data-tuer-satz]").textContent, document.querySelectorAll("[data-gelernt]").length, document.querySelector(".gl-tuer>button").getBoundingClientRect().height >= 44])).toEqual(["12 Sachen gelernt.", 0, true]);
      await bild(page, `tuer-${breite}-${dunkel ? "dunkel" : "hell"}`);
      await page.click(".gl-tuer>button"); await page.waitForSelector("[data-zahl]");
      expect(await page.evaluate(() => [document.querySelector("[data-zahl]").textContent, window.__z.lesungen])).toEqual(["12", 1]);
      await page.click('[data-eintrag="lehre:l1"] [data-korr]'); await page.fill("[data-grund]", "gilt nicht mehr"); await page.click("[data-ja]"); await page.waitForSelector("[data-ok]");
      await page.click(".gl-tuer>button");
      await page.waitForFunction(() => !document.querySelector("[data-gelernt]") && document.querySelector("[data-tuer-satz]").textContent === "11 Sachen gelernt.", null, { timeout: 20000 });
      await ctx.close();
    }
  }, 180000);

  it("la ville tombe : dit dans la phrase, le reste se lit", async (t) => {
    if (!c.browser) return t.skip(c.grund);
    const { page, ctx } = await seite({ breite: 390, dunkel: true, welt: { faellt: true } });
    await page.waitForSelector("[data-zahl]", { timeout: 60000 });
    expect(await page.evaluate(() => document.querySelector("[data-satz]").textContent)).toBe("3 Sachen gelernt. Nicht gelesen: Entscheidungen und ihr Ergebnis, Antworten auf Schichten.");
    await bild(page, "gelernt-390-dunkel-nicht-gelesen");
    await ctx.close();
  }, 120000);
});
