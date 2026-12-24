// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_ressourcen_1215 : le banc visuel dans Chromium, avec les VRAIS composants
//  (VorausO2, VorausblickPremium, ZwillingBefund) sur le monde inventé (welt.js), la feuille de la maison, 390 et 1440,
//  clair et sombre, clé AUS et AN. Contrôles : les textes en or sont visibles, la page ne défile pas en largeur, aucune
//  erreur de page. CAPTURES (facultatif) : RES_BILDER=<dossier> écrit les captures de la livraison, plus deux
//  côte-à-côte AUS | AN à 1440 en clair (R2 Deckung, R3 Kraftstoff). Sans la variable, rien n'est écrit. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { ZP_CSS } from "../../modules/zwillingRegler/premium/stil.js";   // la feuille zp- que Teile.jsx pose dans <head>
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import * as W from "./welt.js";

vi.setConfig({ testTimeout: 240000 });
const ZR = "../../modules/zwillingRegler";
const PROD = JSON.parse(fs.readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const KEY = "hotfix:chiffres_ressourcen_1215";
const BILDER = process.env.RES_BILDER || "";
const JETZT = "2026-12-15T07:14:00.000Z";

const { default: VorausO2 } = await import(`${ZR}/q3/VorausO2.jsx`);
const { default: VorausblickPremium } = await import(`${ZR}/premium/VorausblickPremium.jsx`);
const { default: ZwillingBefund } = await import(`${ZR}/verhalten/ZwillingBefund.jsx`);
const { kraftstoffBefund } = await import(`${ZR}/verhalten/kraftstoffZwilling.js`);
const { unterkunftBefund } = await import(`${ZR}/verhalten/unterkunftZwilling.js`);
const { materialBefund } = await import(`${ZR}/verhalten/materialZwilling.js`);
const { fuhrparkBefund } = await import(`${ZR}/verhalten/fuhrparkZwilling.js`);
const { projekteBefund } = await import(`${ZR}/verhalten/projekteZwilling.js`);
const { lnBefund } = await import(`${ZR}/verhalten/lnZwilling.js`);
const { wirtschaftBefund, defizitBefund } = await import(`${ZR}/verhalten/geldZwilling.js`);
const H = await import("../../lib/hotfixChiffresRessourcen1215.js");

const panel = (ueber, anker, b) => r(h(ZwillingBefund, { an: true, ueber, anker, rechne: () => b, daten: {} }));

/** Les scènes, rendues sous une carte de clés. */
function rendern(karte) {
  _readFromFuerBank(karte); SK.schalterLeserSetzen(() => karte);
  const o2 = { machbarkeit: { stand: "nicht gemessen", wochen: [] }, kraftstoff: { stand: "gemessen", wochen: [{ ...W.KW_OHNE, kw: 51, isoJahr: 2026, tag: "KW51 (erfunden)" }] } };
  const flotte = H.flotteTuev1215(W.FAHRZEUGE, W.HEUTE);
  const von = "2026-12-01", bis = "2026-12-31";
  return {
    vorausblick: r(h(VorausO2, { o2 })) + r(h(VorausblickPremium, { d: W.VORAUS })),
    kraftstoff: panel("Zwilling · Kraftstoff", "zwilling.kraftstoff", kraftstoffBefund({ anfragen: W.ANFRAGEN, wochen: [], schwelleProzent: 10, zuLexoffice: () => 1, fahrzeugVerbrauch: [], lexofficeZahl: 3 })),
    fuhrpark: panel("Zwilling · Fuhrpark", "zwilling.fuhrpark", fuhrparkBefund({ lage: W.LAGE, view: "fzliste", flotte }))
      + panel("Zwilling · TÜV", "zwilling.fuhrpark.tuev", fuhrparkBefund({ lage: W.LAGE, view: "fzwartung", flotte })),
    betrieb: [
      panel("Zwilling · Unterkunft", "zwilling.unterkunft", unterkunftBefund({ unterkuenfte: W.HAEUSER, schichten: [], heute: W.HEUTE })),
      panel("Zwilling · Material", "zwilling.material", materialBefund({ inventar: W.INVENTAR, bewegungen: [], schichten: [], rueckgaben: [], heute: W.HEUTE })),
      panel("Zwilling · Projekte", "zwilling.projekte", projekteBefund({ projekte: W.PROJEKTE, nachtraege: [], weeks: [], kataloge: {}, heute: W.HEUTE })),
      panel("Zwilling · LN-Postfach", "zwilling.ln", lnBefund({ liste: W.lnListe(), alle: W.lnListe(), heute: W.HEUTE, postfach: true })),
      panel("Zwilling · Wirtschaftlichkeit", "zwilling.wirtschaft", wirtschaftBefund({ zeilen: W.OHNE_ERLOES, einsaetze: [], heute: W.HEUTE, von, bis })),
      panel("Zwilling · Defizite", "zwilling.defizit", defizitBefund({ zeilen: W.OHNE_ERLOES })),
    ].join(""),
  };
}

const GOLD = {
  vorausblick: ["nicht erfasst · 0 von 7 Fahrten mit Betrag", "Posten noch nicht sicher besetzt · Bedarf 156 Posten · SI, SA"],
  kraftstoff: ["1 offener Tankbeleg über der Auszahlung (noch nicht geprüft)", "3 Belege warten im Lexoffice-Reiter"],
  fuhrpark: ["1 Fahrer braucht eine Entscheidung vor der Schicht (4 Fahrtage)", "1 Fahrzeug mit abgelaufenem TÜV ohne geplante Fahrt"],
  betrieb: ["Keine Buchung in den nächsten 14 Tagen", "2 ohne Mindestbestand nicht gemessen", "Prognose für 1 Projekt noch nicht gemessen", "Defizit nicht gemessen"],
};
const ALT = { vorausblick: "teilweise erfasst · 0 von 7", kraftstoff: "2 Tankbelege über der Auszahlung", fuhrpark: "1 Fahrt braucht", betrieb: "0 € Gewinn" };

let c;
const R = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  R.aus = rendern(PROD);
  R.an = rendern({ ...PROD, [KEY]: "an" });
  _readFromFuerBank(PROD); SK.schalterLeserSetzen(() => PROD);
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const huelle = (html) => `<div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><section class="tb-modul" data-design="ja">${html}</section></div></main></div>`;
async function seite({ breite, dunkel }, body) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 1000 }, hasTouch: breite < 600, isMobile: breite < 600 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  await page.clock.setFixedTime(new Date(JETZT));
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="${dunkel ? "dark" : "light"}"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\nhtml,body{margin:0;font-family:var(--jf)}</style></head><body>${body}</body></html>`);
  page.fehler = fehler;
  return page;
}
async function bild(page, name) {
  if (!BILDER) return;
  fs.mkdirSync(BILDER, { recursive: true });
  await page.screenshot({ path: path.join(BILDER, `${name}.png`), fullPage: true, animations: "disabled" });
}
const text = (page) => page.evaluate(() => ({ t: document.body.innerText.replace(/\s+/g, " "), doc: [document.documentElement.scrollWidth, window.innerWidth] }));

describe("hotfix:chiffres_ressourcen_1215 · Chromium (390 / 1440, clair / sombre, AUS / AN)", () => {
  for (const breite of [390, 1440]) for (const dunkel of [false, true]) for (const stand of ["aus", "an"]) {
    const wo = `${breite}-${dunkel ? "dunkel" : "hell"}`;
    it(`${stand.toUpperCase()} ${wo} : textes, pas de défilement en largeur, aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const name of Object.keys(GOLD)) {
        const page = await seite({ breite, dunkel }, huelle(R[stand][name]));
        const m = await text(page);
        await bild(page, `${name}-${stand}-${wo}`);
        for (const g of GOLD[name]) expect(m.t.includes(g), `${wo} ${name} ${stand} : ${g}`).toBe(stand === "an");
        expect(m.t.includes(ALT[name]), `${wo} ${name} ${stand} : ${ALT[name]}`).toBe(stand === "aus");
        expect(m.doc[0], `${wo} ${name} : largeur`).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler, `${wo} ${name}`).toEqual([]);
        await page.context().close();
      }
    });
  }
  it("R10 · LN-Postfach, clé AN, 1440 clair : le titre compte les lignes « ohne Gewohnheit » (RES_LN_BILD : la capture)", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const k = { ...PROD, [KEY]: "an" }; _readFromFuerBank(k); SK.schalterLeserSetzen(() => k);
    const html = panel("Zwilling · LN-Postfach", "zwilling.ln", lnBefund({ liste: W.lnOhneGewohnheit(), alle: W.lnOhneGewohnheit(), heute: W.HEUTE, postfach: true }));
    _readFromFuerBank(PROD); SK.schalterLeserSetzen(() => PROD);
    const page = await seite({ breite: 1440, dunkel: false }, huelle(html));
    const m = await text(page);
    if (process.env.RES_LN_BILD) await page.screenshot({ path: process.env.RES_LN_BILD, fullPage: true, animations: "disabled" });
    expect(m.t).toContain("2 LN noch nicht da — Rücklauf nicht gemessen (weniger als 3 frühere Rückläufe)");
    expect(m.t).not.toContain("Kein erwarteter LN offen");
    expect(m.doc[0]).toBeLessThanOrEqual(m.doc[1]);
    expect(page.fehler).toEqual([]);
    await page.context().close();
  });
  it("côte-à-côte AUS | AN, 1440 clair : R2 Deckung et R3 Kraftstoff", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const kopf = (t) => `<p style="margin:0 0 0.5rem;font:600 0.9rem var(--jf);color:var(--tx)">${t}</p>`;
    for (const [name, html] of [["r2-deckung", () => r(h(VorausblickPremium, { d: W.VORAUS }))], ["r3-kraftstoff", (s) => R[s].kraftstoff]]) {
      const spalte = (s) => { const k = s === "an" ? { ...PROD, [KEY]: "an" } : PROD; _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); return `<div style="min-width:0">${kopf(s === "an" ? "Schalter AN (neu)" : "Schalter AUS (heute)")}${html(s)}</div>`; };
      const body = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:1.5rem;padding:1rem">${spalte("aus")}${spalte("an")}</div>`;
      _readFromFuerBank(PROD); SK.schalterLeserSetzen(() => PROD);
      const page = await seite({ breite: 1440, dunkel: false }, huelle(body));
      const m = await text(page);
      await bild(page, `vergleich-${name}-1440-hell`);
      expect(m.t).toContain("Schalter AN (neu)");
      expect(page.fehler).toEqual([]);
      await page.context().close();
    }
  });
});
