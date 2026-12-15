// ============================================================
//  REPRISE 15.12.2026 — hotfix:meine_schritte_v2_1215 (H3) : le banc visuel, dans Chromium. Les VRAIS composants, mondes inventés.
//  Écrans : Mein digitaler Zwilling (Fokus, comme en prod) d'une personne Kraftstoff sans fonction ce jour, et le Leitstand
//  des Netzes (Geschäftsführung) sur des étapes réelles de la v2. 390 et 1440, clair, clé AN et AUS :
//   ① AN : « 13 Schritte in 10 Abläufen », « Profile (Verteilung v2) » ; AUS : rien de cela ;
//   ② la page ne défile pas en largeur ; ③ aucune erreur de page.
//  CAPTURES (facultatif) : MS2_BILDER=<dossier> écrit les captures de la livraison ; sans elle, rien n'est écrit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { ZP_CSS } from "../../modules/zwillingRegler/premium/stil.js";

vi.mock("../../supabase.js", () => ({ supabase: { from: () => ({ select: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }) }), rpc: async () => ({ data: null, error: null }) } }));
vi.setConfig({ testTimeout: 180000 });
const KEY = "hotfix:meine_schritte_v2_1215";
const BILDER = process.env.MS2_BILDER || "";
const SCHRIFT = "html,body{margin:0;font-family:var(--jf)}";
const PROD = JSON.parse(fs.readFileSync(new URL("../chiffres-zwilling-1215/fixtures/karte-prod-cea39e9d30.json", import.meta.url), "utf8"));

const HEUTE = "2026-12-15";
const LEER = { heute: HEUTE, funktionen: [], schritte: [], schritte_gelesen: true, auftraege: [], signale: [], vertretung: { ich_vertrete: [], mich_vertreten: [] } };
const z = (laufend, m = {}) => ({ laufend, verspaetet: 0, kein_traeger: 0, wartet_mensch: 0, wartet_fakt: 0, ...m });
const MODELLE = [{ id: "austritt", name: "Austritt (erfunden)" }, { id: "arbeitsunfall", name: "Arbeitsunfall (erfunden)" }, { id: "tank_beleg_fehlt", name: "Tankbeleg fehlt (erfunden)" }];
const LS = {
  stichtag: HEUTE, profil: "gf", abteilungen: [], gelesen: { dossiers: true, aufgaben: true },
  netz: { gruen: 2, orange: 1, rot: 1, funktionen: [],
    laeufe: [
      { dossier: "d1", ablauf_id: "austritt", nr: 6, funktion_id: "tank_ln", abteilung: "lnb", motiv: "verspaetet", farbe: "orange", frist: "2026-12-14" },
      { dossier: "d2", ablauf_id: "austritt", nr: 5, funktion_id: "rechnung_unterkunft", abteilung: "lnb", motiv: null, farbe: "gruen", frist: null },
      { dossier: "d3", ablauf_id: "arbeitsunfall", nr: 1, funktion_id: "einsatzleitung", abteilung: "einsatzleiter", motiv: "wartet_mensch", farbe: "rot", frist: null },
      { dossier: "d4", ablauf_id: "tank_beleg_fehlt", nr: 3, funktion_id: "tank_ln", abteilung: "lnb", motiv: null, farbe: "gruen", frist: null }] },
  blockaden: { schritte: [], ablaeufe: [{ ablauf_id: "austritt", ...z(2, { verspaetet: 1 }) }, { ablauf_id: "arbeitsunfall", ...z(1, { wartet_mensch: 1 }) }, { ablauf_id: "tank_beleg_fehlt", ...z(1) }],
    funktionen: [], abteilungen: [{ abteilung: "einsatzleiter", ...z(1, { wartet_mensch: 1 }) }, { abteilung: "lnb", ...z(3, { verspaetet: 1 }) }],
    betrieb: z(4, { verspaetet: 1, wartet_mensch: 1 }) },
  masse: { fenster_tage: 90, schritte: [], funktionen: [], im_soll_anteil: null, engpaesse: [], signale: { offen: 0, angenommen: 0, verworfen: 0, automatisch_geschlossen: 0 } },
};

async function rendern(an) {
  const k = { ...PROD };
  if (an) k[KEY] = "an"; else delete k[KEY];
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
  const MZ = (await import("../../modules/tagesbericht/components/MeinZwilling.jsx")).default;
  const LSK = (await import("../../modules/tagesbericht/components/NetzLeitstand.jsx")).default;
  return {
    "mein-zwilling-kraftstoff": r(h(MZ, { start: LEER, heute: HEUTE, ich: { kontoId: "k-x", name: "", drole: "kraftstoff" }, netzLesen: async () => ({ schritte: [] }) })),
    "leitstand-gf": r(h(LSK, { start: LS, modelle: MODELLE, funktionen: [] })),
  };
}

let c;
const R = {};
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-15T09:00:00.000Z"));
  R.an = await rendern(true);
  R.aus = await rendern(false);
  vi.useRealTimers();
  c = await chromiumOeffnen();
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite(k, html) {
  const ctx = await c.browser.newContext({ viewport: { width: k.breite, height: 1000 }, hasTouch: k.breite < 600, isMobile: k.breite < 600 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\n${SCHRIFT}</style></head><body><div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content" id="z-buehne">${html}</div></main></div></body></html>`);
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
  an: { "mein-zwilling-kraftstoff": [/Deine Schritte nach Profil/, /Als Kraftstoff trägst du 13 Schritte in 10 Abläufen\./], "leitstand-gf": [/Profile \(Verteilung v2\)/, /Kraftstoff: 1 laufend · 1 verspätet/, /Kraftstoff: 13 Schritte in 10 Abläufen/, /LN-Management: 23 Schritte in 10 Abläufen/, /9 Schritte gehen an die Person, die die Funktion heute trägt \(7 Lohn, 2 Vier-Augen\)/, /Über die Funktion \(wer sie heute trägt\): 1 laufend/] },
  aus: { "mein-zwilling-kraftstoff": [/Heute nichts für dich/], "leitstand-gf": [/Abteilungen/, /LN-Management: 3 laufend · 1 verspätet/] },
};
const NICHT = { aus: [/Deine Schritte nach Profil/, /Verteilung v2/], an: [/Abteilungen\n/] };

describe("hotfix:meine_schritte_v2_1215 · Chromium (390 / 1440, clair, AN / AUS)", () => {
  for (const schluessel of ["an", "aus"]) for (const breite of [390, 1440]) {
    const wo = `${schluessel.toUpperCase()} ${breite} clair`;
    it(`${wo} : les mots de la clé ; pas de défilement en largeur ; aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const name of Object.keys(ERWARTET[schluessel])) {
        const page = await seite({ breite }, R[schluessel][name]);
        const m = await page.evaluate(MESSEN);
        await bild(page, `${name}-${breite}-clair-${schluessel}`);
        for (const re of ERWARTET[schluessel][name]) expect(m.text, `${wo} ${name} : ①`).toMatch(re);
        for (const re of NICHT[schluessel]) expect(m.text, `${wo} ${name} : ① (rien de plus)`).not.toMatch(re);
        expect(m.doc[0], `${wo} ${name} : ②`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name} : ③`).toEqual([]);
        await page.context().close();
      }
    });
  }
});
