// ============================================================
//  HOTFIX 17.12.2026 (Chefin) · « Anträge & Belege » — clé hotfix:antraege_css_1217 (AUS). DONNÉES INVENTÉES.
//  ① AUS : l'hôte rendu par MaC2EinreichenBlatt est celui d'hier (classes « ma-c2-hote ma-c2-fix », rien de plus) ;
//     AN : l'attribut data-hotfix1217="an" s'ajoute, rien d'autre.
//  ② Chromium, VRAIES feuilles (styles.js, maDesign2, .css MA, ma-c2-1217.css ; avec et sans la couche Telefon-Premium),
//     clé AN, 390 et 650 de large : 2 × 2 ; les 4 tuiles de même hauteur ; titres au même endroit, sans dépasser ; le
//     destinataire sur une ligne (coupé par « … ») ; l'en-tête pleine largeur, d'un seul fond avec la feuille, la croix au
//     bord du contenu. 800 de large : 4 colonnes.
//  CAPTURES (facultatif) : C25_BILDER=<dossier> écrit aus-390, an-390, aus-650, an-650 (deviceScaleFactor 1).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../../supabase.js", () => ({ supabase: { from: () => ({}), rpc: async () => ({ data: null, error: null }) } }));
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => KARTE.an.has(k) }));
vi.mock("../krankEmpfaenger.js", async (o) => ({ ...(await o()), krankEmpfaengerText: () => "Verwaltung, Lohnbuchhaltung, Einsatzleitung, Geschäftsführung, Teamleiter & Administrator" }));
vi.setConfig({ testTimeout: 180000 });

import { css } from "../../../styles.js";
import { MQ2_CSS } from "../../maDesign2/stil.js";
import MaC2EinreichenBlatt from "../MaC2EinreichenBlatt.jsx";
import { C2Menu } from "../MaC2Einreichen.jsx";
import { chromiumOeffnen } from "../../../__tests__/mod-gemeinsam-1111/_chromium.js";

const SCHALTER = "hotfix:antraege_css_1217";
const BILDER = process.env.C25_BILDER || "";
const lies = (rel) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const MA = ["src/modules/ma-design/ma-shell.css", "src/modules/ma-design/ma-responsiv.css", "src/modules/maB3/ma-b3.css", "src/modules/ma-einreichen/ma-c2-host.css", "src/modules/ma-einreichen/ma-c2-1217.css"].map(lies).join("\n");
const TP = ["src/modules/telPremium/basis.css", "src/modules/telPremium/komponenten.css", "src/modules/telPremium/t2-mitarbeiter.css"].map(lies).join("\n");

let c;
beforeAll(async () => { c = await chromiumOeffnen(); }, 240000);
afterAll(async () => { if (c && c.browser) await c.browser.close(); });

async function seite({ breite, an, tp }) {
  const ctx = await c.browser.newContext({ viewport: { width: breite, height: 900 }, deviceScaleFactor: 1 });
  await ctx.route(/^https?:\/\//, (q) => q.abort());
  const page = await ctx.newPage();
  const menu = r(h(C2Menu, { onAktion: () => {} }));
  await page.setContent(`<!doctype html><html data-theme="light"${tp ? " data-tel-premium" : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}\n${MQ2_CSS}\n${MA}\n${tp ? TP : ""}\nhtml,body{margin:0;font-family:var(--jf)}</style></head><body><div class="maapp"><div class="ma-c2-hote ma-c2-fix"${an ? ' data-hotfix1217="an"' : ""}>${menu}</div></div></body></html>`);
  await page.evaluate(() => document.fonts && document.fonts.ready);
  return page;
}
const MESSEN = () => {
  const sheet = document.querySelector(".mx-sheet").getBoundingClientRect();
  const kopf = document.querySelector(".mx-sh-h"); const k = kopf.getBoundingClientRect(); const x = kopf.querySelector(".mx-x").getBoundingClientRect();
  const kacheln = [...document.querySelectorAll(".mx-qt button")].map((e) => {
    const b = e.getBoundingClientRect(); const t = e.querySelector("b"); const s = e.querySelector("small");
    return { h: Math.round(b.height), x: Math.round(b.x), y: Math.round(b.y), titelOben: Math.round(t.getBoundingClientRect().top - b.top),
      titelUeber: t.scrollWidth > t.clientWidth + 1, kleinEineZeile: s.getBoundingClientRect().height <= parseFloat(getComputedStyle(s).fontSize) * 1.8, kleinEllipse: getComputedStyle(s).textOverflow };
  });
  return { sheetB: sheet.width, kopfX: k.x, kopfB: k.width, kopfGrund: getComputedStyle(kopf).backgroundColor, sheetGrund: getComputedStyle(document.querySelector(".mx-sheet")).backgroundColor,
    xRechts: x.right, sheetRechts: sheet.right, pad: parseFloat(getComputedStyle(document.querySelector(".mx-sheet")).paddingRight), kacheln, doc: document.documentElement.scrollWidth };
};
async function bild(page, name) { if (!BILDER) return; fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `${name}.png`), animations: "disabled" }); }

describe("HOTFIX Anträge & Belege (hotfix:antraege_css_1217)", () => {
  it("① AUS : l'hôte d'hier ; AN : seulement l'attribut data-hotfix1217 en plus", () => {
    KARTE.an = new Set();
    const aus = r(h(MaC2EinreichenBlatt, { onWahl: () => {}, onClose: () => {} }));
    expect(aus).toContain('class="ma-c2-hote ma-c2-fix" data-anker="ma-einreichen.blatt"');
    expect(aus).not.toContain("data-hotfix1217");
    KARTE.an = new Set([SCHALTER]);
    const an = r(h(MaC2EinreichenBlatt, { onWahl: () => {}, onClose: () => {} }));
    expect(an).toContain('class="ma-c2-hote ma-c2-fix" data-hotfix1217="an" data-anker="ma-einreichen.blatt"'); expect(an.replace(' data-hotfix1217="an"', "")).toBe(aus);
    KARTE.an = new Set();
  });
  for (const tp of [false, true]) for (const breite of [390, 650]) {
    it(`② AN ${breite}${tp ? " (Telefon-Premium)" : ""} : 2 × 2, mêmes hauteurs, titres alignés et entiers, destinataire sur une ligne, en-tête pleine largeur`, async (ctx) => {
      if (!c.browser) return ctx.skip(c.grund);
      if (!tp) { const p = await seite({ breite, an: false, tp }); await bild(p, `aus-${breite}`); await p.context().close(); }
      const page = await seite({ breite, an: true, tp }); if (!tp) await bild(page, `an-${breite}`);
      const m = await page.evaluate(MESSEN);
      expect(m.doc).toBeLessThanOrEqual(breite);
      expect(new Set(m.kacheln.map((k) => k.x)).size, "2 colonnes").toBe(2);
      expect(new Set(m.kacheln.map((k) => k.h)).size, "même hauteur").toBe(1);
      expect(new Set(m.kacheln.map((k) => k.titelOben)).size, "titres au même endroit").toBe(1);
      for (const k of m.kacheln) { expect(k.titelUeber, "titre entier").toBe(false); expect(k.kleinEineZeile, "destinataire sur une ligne").toBe(true); expect(k.kleinEllipse).toBe("ellipsis"); }
      expect(Math.round(m.kopfX)).toBe(0); expect(Math.round(m.kopfB)).toBe(Math.round(m.sheetB));
      expect(m.kopfGrund).toBe(m.sheetGrund);
      expect(Math.abs(m.xRechts - (m.sheetRechts - m.pad))).toBeLessThanOrEqual(1);
      await page.context().close();
    });
  }
  it("② AN 800 : 4 colonnes, titres entiers", async (ctx) => {
    if (!c.browser) return ctx.skip(c.grund);
    const page = await seite({ breite: 800, an: true, tp: false });
    const m = await page.evaluate(MESSEN);
    expect(new Set(m.kacheln.map((k) => k.y)).size, "une seule rangée").toBe(1);
    for (const k of m.kacheln) expect(k.titelUeber).toBe(false);
    await page.context().close();
  });
});
