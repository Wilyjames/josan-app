// ============================================================
//  M8.css-desktop · nuit du 21.11.2026 · lot css-d-cibles-linkbtn (n°261, M6 atju point 7) sur 726322de76 — BANC ROUGE PUIS VERT.
//
//  Les boutons-icônes .linkbtn (🗑 supprimer, ✎ modifier) n'offraient qu'une cible de 10–12 px de large, 17 px de haut
//  dans les tableaux (la règle 44 px de styles.js l. 138 exclut td) : Fuhrpark Kosten / Zuordnung / Führerschein…,
//  Verwaltung Kosten, Datencenter, Teamleiter-Aufgaben, Kraftstoff-Postfach (?dev=dispo, Administrator, 1280 × 800).
//  Remède : min-width:24px;min-height:24px sur la règle .linkbtn de base (styles.js l. 139, remplacée sur place).
//
//  ROUGE : un .linkbtn icône visible fait moins de 24 px de large ou de haut.   VERT : tous ≥ 24 × 24.
//  TÉMOINS : aucun défilement horizontal ; hors tableau la cible reste ≥ 44 px de haut ; à 390 px aussi ≥ 24 × 24.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
let server, browser, basis;
const fremd = [];

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

// Monde daté : l'app de démo (?dev=dispo) bâtit ses semaines sur « aujourd'hui » du navigateur (Europe/Berlin). Le lundi, la
// semaine neuve ne porte encore aucun bouton-icône au Postfach (rouge à 00:30 Berlin, vert à 23:30 la veille). Horloge du
// navigateur posée sur un mercredi, 10:00 à Berlin, avant le chargement de la page ; le temps s'écoule ensuite normalement.
const JETZT = new Date("2026-11-18T09:00:00.000Z");

async function ziele(view, breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite > 400 ? 800 : 844 }, deviceScaleFactor: 1, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin" });
  await ctx.clock.install({ time: JETZT });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:") return r.continue(); fremd.push(u.href); return r.abort(); });
  await page.goto(basis + "/?dev=dispo");
  const profil = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
  await profil.waitFor({ state: "visible", timeout: 120000 });
  await profil.click();
  await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" });
  await page.waitForTimeout(1500);
  await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), view);
  const icon = () => page.evaluate(() => [...document.querySelectorAll(".linkbtn")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !/[\p{L}\p{N}]{2,}/u.test(e.textContent); }).length);
  for (let i = 0; i < 40 && !(await icon()); i++) await page.waitForTimeout(500);   // la vue se monte tard sous charge
  const m = await page.evaluate(() => ({
    hScroll: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    knoepfe: [...document.querySelectorAll(".linkbtn")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; }).map((e) => { const b = e.getBoundingClientRect();
      return { t: e.textContent.trim().slice(0, 20), icon: !/[\p{L}\p{N}]{2,}/u.test(e.textContent), td: !!e.closest("td"), w: Math.round(b.width * 10) / 10, h: Math.round(b.height * 10) / 10, anker: e.dataset.anker || "" }; }),
  }));
  await ctx.close();
  return m;
}

describe("css-d-cibles-linkbtn · les boutons-icônes .linkbtn offrent une cible d'au moins 24 × 24 px", () => {
  for (const view of ["fzkosten", "fzzuord", "kosten", "datencenter", "todosall", "postfach"]) {
    it(`1280 px, « ${view} » : chaque .linkbtn icône ≥ 24 × 24`, async () => {
      const m = await ziele(view, 1280);
      const icons = m.knoepfe.filter((k) => k.icon);
      expect(icons.length, "prémisse : la vue porte des boutons-icônes").toBeGreaterThan(0);
      expect(icons.filter((k) => k.w < 24 || k.h < 24).map((k) => `« ${k.t} » ${k.w}×${k.h} ${k.anker}`), "cibles < 24 px").toEqual([]);
      expect(m.knoepfe.filter((k) => !k.td && k.h < 44).map((k) => `« ${k.t} » ${k.h}`), "hors tableau : 44 px gardés").toEqual([]);
      expect(m.hScroll, "aucun défilement horizontal").toBeLessThanOrEqual(0);
      expect(fremd, "aucune requête hors 127.0.0.1").toEqual([]);
    }, 240000);
  }
  it("témoin 390 px, « fzkosten » : cibles ≥ 24 × 24, aucun défilement horizontal", async () => {
    const m = await ziele("fzkosten", 390);
    const icons = m.knoepfe.filter((k) => k.icon);
    expect(icons.length).toBeGreaterThan(0);
    expect(icons.filter((k) => k.w < 24 || k.h < 24).map((k) => `« ${k.t} » ${k.w}×${k.h}`)).toEqual([]);
    expect(m.hScroll).toBeLessThanOrEqual(0);
  }, 240000);
});
