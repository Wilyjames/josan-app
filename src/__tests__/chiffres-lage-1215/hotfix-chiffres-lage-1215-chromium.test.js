// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_lage_1215 : le banc visuel, dans Chromium. Les VRAIS composants, données INVENTÉES :
//  Leitstand › Lage (LeitstandPremiumAnsicht, semaine et Vorwoche) ; 390 et 1440, clair et sombre ; clé AN et AUS :
//   ① AN : les chiffres corrigés sont visibles (période des tuiles, Schichten sans heure, « Std. ») ; AUS : les mots d'hier ;
//   ② la page ne défile pas en largeur ; ③ aucune erreur de page.
//  CAPTURES (facultatif) : CHIFFRES_LAGE_BILDER=<dossier> écrit les captures de la livraison ; sans elle, rien n'est écrit.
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
const K = "hotfix:chiffres_lage_1215";
const BILDER = process.env.CHIFFRES_LAGE_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const DIENSTAG = "2026-12-15";
const KARTE_PROD = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/zahlen-1215/karte-prod-1215.json"), "utf8")).karte;

const leer = (sid, uhr) => ({ uhrzeit: uhr, kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid });
const block = (titel, uhr, sid0) => ({
  titles: Array.from({ length: 7 }, (_, d) => (d === 0 ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => leer(`${sid0}-${d}`, d === 0 ? uhr : "")),
  pers: Array.from({ length: 3 }, (_, i) => ({ perDay: { 0: { gemeldet: `Person ${sid0}${i} (erfunden)`, funktion: "100" } } })),
});

async function rendern(an, zeitraum) {
  vi.resetModules();
  const k = { ...KARTE_PROD };
  if (an) k[K] = "an"; else delete k[K];
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const W = await import("../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js");
  const d = W.leitstand(DIENSTAG);
  d.weeks[0].blocks.push(block("Baustelle West · Gleis 7 (erfunden)", "Ab 10h00", "w0"));
  d.weeks[1].blocks.push(block("Baustelle Ost · Gleis 9 (erfunden)", "00: 00 - 08:00", "o1"));
  const { LeitstandPremiumAnsicht } = await import("../../modules/zwillingRegler/leitstandPremium/LeitstandPremium.jsx");
  return r(h(LeitstandPremiumAnsicht, { daten: d, faelle: [], heute: DIENSTAG, jetzt: new Date("2026-12-15T15:20:00Z"), darf: true, zeitraumStart: zeitraum, porten: { autonomieMelden: () => {} } }));
}

let c;
const R = { an: {}, aus: {} };
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T15:20:00.000Z"));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  for (const z of ["woche", "vorwoche"]) { R.an[z] = await rendern(true, z); R.aus[z] = await rendern(false, z); }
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
const MESSEN = () => ({ doc: [document.documentElement.scrollWidth, window.innerWidth], text: document.body.innerText.replace(/ /g, " ") });
async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.locator("#z-buehne").first().screenshot({ path: path.join(BILDER, `${name}.png`), animations: "disabled" });
}

const ERWARTET = {
  an: { woche: [/3 Schichten ohne lesbare Uhrzeit sind nicht mitgezählt\./, /ab heute \(15\.12\.\) bis 12\.01\./, /KW 51, bis gestern/, /Fehlende Stunden · KW 51/], vorwoche: [/3 Schichten ohne lesbare Uhrzeit/, /Fehlende Stunden · KW 50/] },
  aus: { woche: [/Fehlende Stunden diese Woche/], vorwoche: [/Fehlende Stunden diese Woche/] },
};
const NIE = { an: [/\d Std(?![.\w])/, /\d\sh\b/], aus: [/ohne lesbare Uhrzeit/, /ab heute \(15\.12\.\)/] };

describe("hotfix:chiffres_lage_1215 · Chromium (390 / 1440, clair / sombre, AN / AUS)", () => {
  for (const schluessel of ["an", "aus"]) for (const breite of [390, 1440]) for (const dunkel of [false, true]) {
    const wo = `${schluessel.toUpperCase()} ${breite} ${dunkel ? "sombre" : "clair"}`;
    it(`${wo} : les chiffres de la clé visibles ; pas de défilement en largeur ; aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const z of ["woche", "vorwoche"]) {
        const page = await seite({ breite, dunkel }, R[schluessel][z]);
        const m = await page.evaluate(MESSEN);
        await bild(page, `lage-${z}-${schluessel}-${breite}-${dunkel ? "dunkel" : "hell"}`);
        for (const re of ERWARTET[schluessel][z]) expect(m.text, `${wo} ${z} : ①`).toMatch(re);
        for (const re of NIE[schluessel]) expect(m.text, `${wo} ${z} : ① (jamais)`).not.toMatch(re);
        expect(m.doc[0], `${wo} ${z} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${z} : ③`).toEqual([]);
        await page.context().close();
      }
    });
  }
});
