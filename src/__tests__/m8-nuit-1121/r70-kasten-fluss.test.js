// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, n°70 RÉÉCRIRE réduit — DECISION-E2-a, F3) — BANC NAVIGATEUR ROUGE PUIS VERT.
//  Le Kasten du Wochenplan s'ouvre SOUS le Board : la page saute dessus (scrollDetail → scrollIntoView) et la carte
//  tapée quitte l'écran. Mesuré sur 726322 (Administrator, 1440×900) : carte à top −142, Kasten de 1 813 px.
//  Clé NEUVE AUS `planung:kasten_fluss_1121` : à partir de 621×600 le Kasten reste COLLÉ en bas de la fenêtre
//  (sticky, défile dedans, hauteur-jeton, coin du J libre) et la page ne saute plus ; fenêtre basse (≥ 621 de large,
//  < 600 de haut) : feuille fixe en bas. Téléphone (≤ 620) : rien ne change. La poignée (mosaicH) n'est pas touchée.
//  MESURE : la carte tapée reste entière à l'écran ET le haut du Kasten est à l'écran (distance ≤ 1 fenêtre).
//  Témoins AUS (absente, "", aus, ein, true, AN) : la page saute comme aujourd'hui, aucun attribut posé.
//  Morsure : BANC_MORSURE=1 (la clé reste « aus » dans les cas AN). Local seulement, monde de démonstration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const K = "planung:kasten_fluss_1121";
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
let server, browser, basis;

beforeAll(async () => {
  server = await createServer({ root: WURZEL, configFile: path.join(WURZEL, "vite.config.js"), logLevel: "error",
    server: { port: 0, host: "127.0.0.1", hmr: false } });
  await server.listen();
  basis = "http://127.0.0.1:" + server.httpServer.address().port;
  browser = await chromium.launch();
}, 240000);
afterAll(async () => { if (browser) await browser.close(); if (server) await server.close(); });

/** Ouvre le Wochenplan (Administrator), pose la carte read_from, tape la première carte, mesure. */
async function oeffnen(width, height, karte) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", locale: "de-DE", timezoneId: "Europe/Berlin", serviceWorkers: "block" });
  const page = await ctx.newPage();
  await page.route("**/*", (r) => { const u = new URL(r.request().url()); if (u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:") return r.continue(); return r.abort(); });
  try {
    await page.goto(basis + "/?dev=dispo");
    const p = page.getByRole("button").filter({ hasText: /^Administrator/ }).first();
    await p.waitFor({ timeout: 180000 }); await p.click();
    await page.waitForSelector("[data-anker^='menue-eintrag-']", { state: "attached", timeout: 120000 });
    await page.evaluate(`import("/src/data/backendFlag.js").then((m) => m._readFromFuerBank(${JSON.stringify(karte)}))`);
    await page.evaluate(() => document.querySelector("[data-anker='menue-eintrag-plan']").click());
    const k = page.locator("[data-anker='wochenplan.karte']:visible").first();
    await k.waitFor({ timeout: 60000 }); await page.waitForTimeout(800);
    await k.scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
    const vorY = await page.evaluate(() => scrollY);
    await k.click(); await page.waitForTimeout(1200);
    return await page.evaluate((vorY) => {
      const r = (e) => e && (({ top, bottom, height }) => ({ top: Math.round(top), bottom: Math.round(bottom), height: Math.round(height) }))(e.getBoundingClientRect());
      const d = document.getElementById("k2-detail");
      return { vh: innerHeight, vorY, nachY: Math.round(scrollY), karte: r(document.querySelector(".wm-card.wm-gewaehlt")), kasten: r(d),
        attr: document.documentElement.hasAttribute("data-kasten-fluss"), position: d ? getComputedStyle(d).position : null, griffe: document.querySelectorAll(".wm-resize").length };
    }, vorY);
  } finally { await ctx.close(); }
}
const sichtbar = (m) => m.karte && m.kasten && m.karte.top >= 0 && m.karte.bottom <= m.vh && m.kasten.top < m.vh && m.kasten.top >= 0;

describe("n°70 · le Kasten reste près de la carte tapée (clé « an »)", () => {
  for (const [w, h, pos] of [[1440, 900, "sticky"], [1024, 768, "sticky"], [1024, 560, "fixed"]]) {
    it(`${w}×${h} : la carte tapée reste entière à l'écran, le Kasten aussi (${pos})`, async () => {
      const m = await oeffnen(w, h, { [K]: AN });
      expect(m.kasten, "le Kasten est ouvert").toBeTruthy();
      expect(sichtbar(m), `carte ${JSON.stringify(m.karte)} · Kasten ${JSON.stringify(m.kasten)} · fenêtre ${m.vh}`).toBe(true);
      expect(m.karte.bottom, "la carte n'est pas cachée sous le Kasten").toBeLessThanOrEqual(m.kasten.top);
      expect(m.position).toBe(pos);
      expect(m.kasten.height, "le Kasten défile dedans : pas plus haut que la fenêtre").toBeLessThanOrEqual(m.vh);
    }, 400000);
  }
  it("téléphone 390×844 : rien ne change (la feuille fixe de la prod)", async () => {
    const aus = await oeffnen(390, 844, {});
    const an = await oeffnen(390, 844, { [K]: AN });
    expect(an.position).toBe(aus.position);
    expect([an.nachY, an.kasten && an.kasten.top]).toEqual([aus.nachY, aus.kasten && aus.kasten.top]);
  }, 400000);
});

describe("n°70 · témoins AUS — aujourd'hui, à l'identique (1440×900)", () => {
  for (const [nom, w] of [["absente", undefined], ["vide", ""], ["aus", "aus"], ["ein", "ein"], ["true", true], ["AN", "AN"]]) {
    it(`clé ${nom} : aucun attribut, la page saute au Kasten comme aujourd'hui, la poignée telle quelle`, async () => {
      const m = await oeffnen(1440, 900, w === undefined ? {} : { [K]: w });
      expect(m.attr).toBe(false);
      expect(m.position).toBe("static");
      expect(m.nachY, "la page a sauté au Kasten").toBeGreaterThan(m.vorY);
      expect(Math.abs(m.kasten.top), "le Kasten en haut de la fenêtre (sous l'en-tête collé)").toBeLessThan(m.vh / 4);
    }, 400000);
  }
  it("la poignée : même nombre sous la clé « an » que sous AUS (la carte prod la masque déjà, plan:wochenplan_ohne_griff)", async () => {
    const aus = await oeffnen(1440, 900, {});
    const an = await oeffnen(1440, 900, { [K]: "an" });
    expect(an.griffe).toBe(aus.griffe);
  }, 400000);
});
