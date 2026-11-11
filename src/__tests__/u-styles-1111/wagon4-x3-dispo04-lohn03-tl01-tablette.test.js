// Wagon u-styles n°4 (11.11.2026) — fautes routées à A.u-styles, mesurées dans Chromium avec la feuille
// de la maison (index.html + styles.js + ma-app.js), aux trois tailles 390 / 820 (tablette tactile) / 1440.
//  X3 (M1.r31)            styles.js:12270  .aufg-d-befehle collante au téléphone → statique.
//  PR-dispo-f-04 (M2)     styles.js:18865  étoile du fil 28 px et « ✎ » 10 px en tablette tactile → 44 px.
//  R29A-10 (M1.r29a)      même ligne : ✎/🗑 du registre Dokumenttypen (td.no-print > .linkbtn) → 44 px de large.
//  PR-lohn-f-03 (M2)      styles.js:8132   onglet « Büro » 32–33 px de large → 44 px.
//  PR-tl-f-01 tablette    styles.js:4389   champs 13,5 px à 820 dans le Lohn (.inp, .inp.cell, .inp.mini) → 16 px.
// Wortlaut l.143 (P8) : « cibles tactiles … corriger tout ce qui n'est pas nickel en mobile ».
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { css } from "../../styles.js";
import { MA_APP_CSS } from "../../styles/ma-app.js";

const kopf = [...fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");
const GERAETE = {
  390: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  820: { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true },
  1440: { viewport: { width: 1440, height: 900 } },
};

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function mess(breite, html, fn) {
  const p = await browser.newPage(GERAETE[breite]);
  try {
    await p.setContent(`<!doctype html><html data-theme="light" data-fs="norm" data-fs-prozent="100" data-schrift="standard"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${kopf}</style><style>${css}</style><style>${MA_APP_CSS}</style></head><body><div class="shell"><main class="main">${html}</main></div></body></html>`);
    return await p.evaluate(fn);
  } finally { await p.close(); }
}
const breite = () => [...document.querySelectorAll("[data-f]")].map((e) => Math.round(e.getBoundingClientRect().width));

describe("X3 · .aufg-d-befehle n'est plus collante au téléphone", () => {
  it("390 : position statique", async () => {
    const pos = await mess(390, `<div class="aufg-d-befehle" data-f><button>OK</button></div>`, () => getComputedStyle(document.querySelector("[data-f]")).position);
    expect(pos).not.toBe("sticky");
  }, 30000);
});

describe("PR-dispo-f-04 + R29A-10 · étoile du fil et ✎/🗑 des tableaux : 44 px de large au toucher", () => {
  const html = `<nav class="nav-faden no-print"><button type="button" class="nav-faden-stern" data-f>★</button></nav>
    <table class="tbl vw-tbl"><tbody><tr><td>Typ</td><td class="no-print"><button class="linkbtn" data-f>✎</button><button class="linkbtn del" data-f>🗑</button></td></tr></tbody></table>`;
  for (const b of [390, 820]) {
    it(`${b} : toutes les cibles ≥ 44 px de large`, async () => {
      const w = await mess(b, html, breite);
      expect(Math.min(...w)).toBeGreaterThanOrEqual(44);
    }, 30000);
  }
  it("1440 (souris) : témoin, les boutons existent", async () => {
    const w = await mess(1440, html, breite);
    expect(w.length).toBe(3);
  }, 30000);
});

describe("PR-lohn-f-03 · onglets de Lohn : 44 px de large au toucher", () => {
  const html = `<div class="plan-toolbar no-print lohn-bar"><div class="seg2"><button class="on" data-f>Lohn-Monat</button><button data-f>Mitarbeiter-Verlauf</button><button data-f>Nachweis</button><button data-f>Büro</button><button data-f>Abzüge</button><button data-f>Klärung</button><button data-f>Konditionen</button><button data-f>AZK-Einstellungen</button></div></div>`;
  for (const b of [390, 820]) {
    it(`${b} : chaque onglet ≥ 44 px de large et porte min-width 44 px (mesure M2 : « Büro » 32–33 px dans l'app)`, async () => {
      const w = await mess(b, html, breite);
      expect(Math.min(...w)).toBeGreaterThanOrEqual(44);
      const mw = await mess(b, html, () => [...document.querySelectorAll("[data-f]")].map((e) => parseFloat(getComputedStyle(e).minWidth) || 0));
      // au téléphone (≤ 620 px) la grille minmax(117px,1fr) de styles.js:15639 tient déjà la largeur ; à 820 c'est min-width
      if (b === 820) expect(Math.min(...mw)).toBeGreaterThanOrEqual(44);
    }, 30000);
  }
});

describe("PR-tl-f-01 (tablette) · champs du Lohn à 16 px en tablette tactile", () => {
  const html = `<input data-f class="inp"><table class="tbl"><tbody><tr><td><input data-f class="inp cell"></td><td><input data-f class="inp mini"></td></tr></tbody></table><select data-f class="inp"><option>a</option></select>`;
  const groesse = () => [...document.querySelectorAll("[data-f]")].map((e) => parseFloat(getComputedStyle(e).fontSize));
  for (const b of [390, 820]) {
    it(`${b} : aucun champ sous 16 px`, async () => {
      expect(Math.min(...(await mess(b, html, groesse)))).toBeGreaterThanOrEqual(16);
    }, 30000);
  }
});
