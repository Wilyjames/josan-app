// ============================================================
//  Z · ZAHLEN 1215 (hotfix:zahlen_1215) — le banc visuel, dans Chromium. Les VRAIS composants, données inventées :
//  Leitstand › Lage (LeitstandPremiumAnsicht sur W1L), Digitaler Zwilling › Kalender (LageAus + kalenderLage), Kraftstoff ›
//  « Vor dem Senden prüfen » (LexofficeVorschauBlatt) ; la feuille de la maison ; police de la maison (Inter) ; 390 et 1440,
//  clair et sombre ; clé AN et AUS :
//   ① AN : les mots de la clé sont visibles (« 563,2 Stunden » à côté de « 0 von 563,2 Std. » (correction 13 allumée), « nicht gemessen »
//      ou « — » pour les Stunden, « 117 Tage überfällig · 16 heute noch offen » sur W8, « 1.234,50 € ») ; AUS : les mots d'hier ;
//   ② la page ne défile pas en largeur ; ③ aucune erreur de page.
//  CAPTURES (facultatif) : ZAHLEN_BILDER=<dossier> écrit les captures de la livraison ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
vi.setConfig({ testTimeout: 180000 });
const SCHALTER = "hotfix:zahlen_1215";
const BILDER = process.env.ZAHLEN_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";

async function rendern(an) {
  const M = await import("./_messen.js");
  const S = await import("./_aus-szenen.js");
  const k = { ...M.KARTEN.train };
  if (an) k[SCHALTER] = "an"; else delete k[SCHALTER];
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const { LageAus } = await import("../../modules/tagesbericht/components/DigZwLage.jsx");
  const { kalenderLage } = await import("../../modules/tagesbericht/digzwLage.js");
  const b = await S.blatt(), l = await S.lage();
  return {
    lage: l.lage_seite,
    kalender: r(h(LageAus, { lage: kalenderLage({ gesamt: (await import("../../modules/tagesbericht/logic.js")).teamKennzahlen((await import("./welt.js")).w8Team(), "2026-12-01", "2026-12-31", "2026-12-15").gesamt, personen: 16, periode: "Dezember 2026" }) })),   // W8 : 43 / 176, aucune heure
    blatt: b.blatt_tausend,
  };
}

let c;
const R = {};
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  R.an = await rendern(true);
  R.aus = await rendern(false);
  vi.useRealTimers();
  c = await chromiumOeffnen();
}, 240000);
afterAll(async () => { vi.unstubAllGlobals(); if (c && c.browser) await c.browser.close(); });

async function seite(k, html) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 1000 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${k.dunkel ? "dark" : "light"}" data-hf-texte-1214=""><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content" id="z-buehne">${html}</div></main></div></body></html>`);
  page.fehler = fehler;
  return page;
}
const MESSEN = () => ({ doc: [document.documentElement.scrollWidth, window.innerWidth], text: document.body.innerText.replace(/ /g, " ") });
async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.locator("#z-buehne").first().screenshot({ path: path.join(BILDER, `${name}.png`), animations: "disabled" });
}

const ERWARTET = {
  an: { lage: [/563,2 Std\. zu prüfen\./, /563,2 Stunden/], kalender: [/Stunden/, /117 Tage überfällig · 16 heute noch offen/], blatt: [/vorher: 1\.234,50 €/] },
  aus: { lage: [/563,2 Std\. zu prüfen\./, /563 Stunden/], kalender: [/0 (h|Std\.)/, /133 Lücken/], blatt: [/vorher: 1234,50 €/] },
};

describe("hotfix:zahlen_1215 · Chromium (390 / 1440, clair / sombre, AN / AUS)", () => {
  for (const schluessel of ["an", "aus"]) for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${schluessel.toUpperCase()} ${breite} ${dunkel ? "sombre" : "clair"}`;
    it(`${wo} : les mots de la clé visibles ; pas de défilement en largeur ; aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const name of ["lage", "kalender", "blatt"]) {
        const page = await seite({ breite, dunkel }, R[schluessel][name]);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-${schluessel}-${breite}-${dunkel ? "dunkel" : "hell"}`);
        for (const re of ERWARTET[schluessel][name]) expect(m.text, `${wo} ${name} : ①`).toMatch(re);
        if (name === "kalender" && schluessel === "an") expect(m.text, `${wo} kalender : pas de « 0 h »`).not.toMatch(/Stunden\s*0 (h|Std\.)/);
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name} : ③`).toEqual([]);
        await page.context().close();
      }
    });
  }
});
