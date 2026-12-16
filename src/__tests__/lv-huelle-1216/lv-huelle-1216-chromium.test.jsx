// ============================================================
//  HOTFIX LV-HÜLLE (REPRISE, 16.12.2026) — hotfix:lv_huelle_gemessen_1215 : le banc visuel dans Chromium, avec le VRAI
//  ZwillingBefund et la feuille de la maison, 390 et 1440, en clair, clé AUS et AN, sur la carte de la prod (R7
//  chiffres_ressourcen_1215 allumée, comme sur le téléphone de la Chefin). Contrôles : textes, pas de défilement en
//  largeur, aucune erreur de page. CAPTURES : LVH_BILDER=<dossier> les écrit ; sans la variable, rien. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { css } from "../../styles.js";
import { ZP_CSS } from "../../modules/zwillingRegler/premium/stil.js";
import { chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import * as W from "./welt.js";

vi.setConfig({ testTimeout: 240000 });
const PROD = JSON.parse(fs.readFileSync(new URL("../chiffres-ressourcen-1215/fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const HEUTE_PROD = { ...PROD, "hotfix:chiffres_ressourcen_1215": "an" };
const KEY = "hotfix:lv_huelle_gemessen_1215";
const BILDER = process.env.LVH_BILDER || "";
const { default: ZwillingBefund } = await import("../../modules/zwillingRegler/verhalten/ZwillingBefund.jsx");
const { projekteBefund } = await import("../../modules/zwillingRegler/verhalten/projekteZwilling.js");

const panel = (welt) => r(h(ZwillingBefund, { an: true, ueber: "Zwilling · Projekte", anker: "zwilling.projekte", rechne: () => projekteBefund({ projekte: W.WELTEN[welt], nachtraege: [], weeks: W.WEEKS, kataloge: {}, heute: W.HEUTE }), daten: {} }));
function rendern(karte) {
  _readFromFuerBank(karte); SK.schalterLeserSetzen(() => karte);
  return { keinGemessen: panel("keinGemessen"), teil: panel("teil"), alle: panel("alle") };
}
const GOLD = {
  keinGemessen: { an: ["Hülle reicht nicht — nicht gemessen (Prognose für 2 Projekte fehlt)", "Funktionen außerhalb LV (je Projekt) · 4 Schichten geplant"], aus: ["Hülle reicht nicht · Prognose für 2 Projekte noch nicht gemessen"] },
  teil: { an: ["Hülle reicht nicht · 1 von 3 gemessen", "Nachtrag vorbereiten · 1 von 3 gemessen"], aus: ["Hülle reicht nicht · Prognose für 2 Projekte noch nicht gemessen"] },
  alle: { an: ["Hülle reicht nicht · 2 von 2 gemessen"], aus: ["Hülle reicht nicht"] },
};

let c;
const R = {};
beforeAll(async () => {
  c = await chromiumOeffnen();
  R.aus = rendern(HEUTE_PROD);
  R.an = rendern({ ...HEUTE_PROD, [KEY]: "an" });
  _readFromFuerBank(PROD); SK.schalterLeserSetzen(() => PROD);
}, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

const huelle = (html) => `<div class="shell"><aside class="side no-print"></aside><main class="main"><div class="content"><section class="tb-modul" data-design="ja">${html}</section></div></main></div>`;
async function seite(breite, body) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, hasTouch: breite < 600, isMobile: breite < 600, deviceScaleFactor: 2 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const fehler = [];
  page.on("pageerror", (e) => fehler.push(String(e && e.message)));
  await page.setContent(`<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${ZP_CSS}\nhtml,body{margin:0;font-family:var(--jf)}</style></head><body>${body}</body></html>`);
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  page.fehler = fehler;
  return page;
}

describe("hotfix:lv_huelle_gemessen_1215 · Chromium (390 / 1440, clair, AUS / AN)", () => {
  for (const breite of [390, 1440]) for (const stand of ["aus", "an"]) {
    it(`${stand.toUpperCase()} ${breite} : textes, pas de défilement en largeur, aucune erreur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      for (const welt of Object.keys(GOLD)) {
        const page = await seite(breite, huelle(R[stand][welt]));
        const m = await page.evaluate(() => ({ t: document.body.innerText.replace(/\s+/g, " "), doc: [document.documentElement.scrollWidth, window.innerWidth] }));
        if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${welt}-${stand}-${breite}-hell.png`), fullPage: true, animations: "disabled" }); }
        for (const g of GOLD[welt][stand]) expect(m.t.includes(g), `${breite} ${welt} ${stand} : ${g}`).toBe(true);
        if (stand === "an") expect(m.t.includes("noch nicht gemessen"), `${breite} ${welt} : R7 remplacée`).toBe(false);
        expect(m.doc[0]).toBeLessThanOrEqual(m.doc[1]);
        expect(page.fehler).toEqual([]);
        await page.context().close();
      }
    });
  }
});
