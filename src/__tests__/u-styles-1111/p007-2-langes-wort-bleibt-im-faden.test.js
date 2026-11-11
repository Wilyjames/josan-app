// VERT depuis la correction u-styles de P007-2 (src/styles/refonte/maapp.js:197, règle à la suite) ; avant : la bulle d'un mot de 200 caractères sortait du fil.
// ============================================================
//  PARCOURS 007 · P007-2 (MAJEUR) — Team du Mitarbeiter, fil Disposition : un mot long sans
//  espace (lien collé, référence) donnait une bulle de ~1660 px, bord gauche à −1300 px :
//  le début du message hors écran. Cause : `overflow-wrap:break-word` ne réduit pas la largeur
//  min-content d'un élément flex, donc la bulle (.mx-bb, colonne flex) ne rétrécit pas ; les fils
//  .mx-team-gruppe et .mx-team-alle n'avaient même pas la règle.
//
//  CORRECTION : src/styles/ma-app.js est GÉNÉRÉ (scripts/maquette/palette-zu-modul.cjs, banc octet pour octet
//  maDesign2/mq2-generator-regen) : la ligne 1615 ne se change pas à la main. La règle vit donc dans la feuille
//  refonte du Mitarbeiter (chargée après), `overflow-wrap:anywhere` sur les cinq fils.
//  BANC : les VRAIES feuilles (css de styles.js + MA_APP_CSS + REFONTE_CSS) dans
//  Chromium, squelette des fils (DispoFaden.jsx:70-96, TeamGruppe.jsx:24, AlleMitarbeiterKanal.jsx:116 :
//  .maapp > .macontent > .mx-chat.<fil> > .mx-msgs > .mx-bm[.me.mx-me] > .mx-bb > span.mx-txt),
//  aux trois tailles 390 / 820 / 1440. Le banc d'origine (parcours-007-1111, app entière) reste
//  la preuve à l'écran ; celui-ci garde la règle. Sans navigateur, il le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";
import { MA_APP_CSS } from "../../styles/ma-app.js";
import { REFONTE_CSS } from "../../styles/refonte/index.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null;
let grund = "";
const WORT = "REF" + "x".repeat(200);
const FAEDEN = ["mx-team-dispo", "mx-team mx-team-gruppe", "mx-team-fil mx-team-alle"];
const faden = (kl) => `<div class="mx-chat ${kl}" style="--c:#b08d3c"><div class="mx-ch-h"><span class="mx-tx"><b>Disposition</b></span></div><div class="mx-msgs">`
  + `<div class="mx-bm"><span class="mx-who">Disposition</span><div class="mx-bb"><span class="mx-txt">${WORT}</span><span class="mx-tm2">08:00</span></div></div>`
  + `<div class="mx-bm me mx-me"><div class="mx-bb"><span class="mx-txt">${WORT}</span><span class="mx-tm2">08:01</span></div></div>`
  + `</div></div>`;
const seite = (kl) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}${MA_APP_CSS}${REFONTE_CSS}</style></head><body style="margin:0"><div class="maapp"><div class="macontent">${faden(kl)}</div></div></body></html>`;
const GROESSEN = [
  { name: "390", viewport: { width: 390, height: 844 }, mobil: true },
  { name: "820", viewport: { width: 820, height: 1180 }, mobil: false },
  { name: "1440", viewport: { width: 1440, height: 900 }, mobil: false },
];

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("u-styles · P007-2 : un mot de 200 caractères reste dans le fil", () => {
  for (const g of GROESSEN) for (const kl of FAEDEN) {
    it(`${g.name} px · ${kl.split(" ").pop()} : les deux bulles (reçue, envoyée) tiennent dans .mx-msgs`, async () => {
      if (!browser) { console.warn("[u-styles P007-2] kein Chromium — Banc übersprungen: " + grund); return; }
      const ctx = await browser.newContext({ viewport: g.viewport, deviceScaleFactor: 1, ...(g.mobil ? { isMobile: true, hasTouch: true } : {}) });
      await ctx.route(/^https?:\/\//, (r) => r.abort());
      const page = await ctx.newPage();
      await page.setContent(seite(kl));
      const m = await page.evaluate(() => {
        const box = document.querySelector(".mx-msgs").getBoundingClientRect();
        return [...document.querySelectorAll(".mx-bb")].map((b) => { const r = b.getBoundingClientRect(); return { l: Math.round(r.left - box.left), r: Math.round(box.right - r.right), w: Math.round(r.width), box: Math.round(box.width) }; });
      });
      await ctx.close();
      expect(m).toHaveLength(2);
      for (const x of m) {
        expect(x.box).toBeLessThanOrEqual(g.viewport.width);
        expect(x.l, "bord gauche de la bulle dans le fil").toBeGreaterThanOrEqual(-1);
        expect(x.r, "bord droit de la bulle dans le fil").toBeGreaterThanOrEqual(-1);
      }
    }, 60000);
  }
});
