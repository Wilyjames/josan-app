// ============================================================
//  12.11.2026 · M3.chef-css (jeton styles.js prêté par A, 06:00Z) — c-stat-08 VERT.
//  La loi du pouce au bureau (Wortlaut 185) : la vraie feuille `css` de styles.js dans Chromium, à 390 et à
//  1440 px ; toute commande ≥ 44 px de haut. Rouge sur la prod @8ccb1e3112 (4 commandes à 35 px à 1440), vert
//  une fois styles.js:138 remplacée.
//  12.11 10:10Z (A.chef-train …8mzp) : ce banc lançait le script .rouge de M1.c-stat par spawnSync, donc
//  chromium.launch() HORS de vitest et hors de la garde. Il mesure maintenant DANS vitest : le Chromium est lancé
//  par ce fichier, sous les setupFiles de la garde (banc-ohne-prod, setup-netzsperre). Il porte -browser pour
//  tomber sous le motif d'exclusion des suites. Le script .rouge (fichier de M1, FAUTE pour A) n'est plus lancé
//  par aucun banc et n'est pas modifié. La page est posée par setContent : aucune requête réseau.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright"; import { existsSync } from "node:fs";
import { css } from "../../styles.js";

// Les mêmes commandes que le banc .rouge de M1.c-stat (src/modules/statistik/__tests__/c-stat-08-…rouge.mjs).
const KNOEPFE = `<div class="shell"><div class="content"><div class="main"><div class="kf-lt stk"><section class="sec"><div class="sec-b">
  <button class="btn">PDF</button> <button class="btn">DATEV Buchungsstapel</button>
  <button class="btn-ghost sm no-print">✏ Regeln ändern</button> <button class="btn ok">Speichern</button>
  <div class="seg"><button class="on">Monat</button><button>Tag</button></div>
</div></section></div></div></div></div>`;

let browser;
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));   // 23.12 : le Chromium de la machine d'abord
beforeAll(async () => { browser = await chromium.launch({ args: ["--no-sandbox"], ...(PFAD ? { executablePath: PFAD } : {}) }); }, 120000);
afterAll(async () => { await browser?.close(); });

describe("c-stat-08 · la loi du pouce au bureau (Wortlaut 185)", () => {
  it("toutes les commandes font ≥ 44 px à 390 et à 1440 px (avant : 4 à 35 px à 1440)", async () => {
    const schlecht = [];
    let vus = 0;
    for (const breite of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
      await page.setContent(`<!doctype html><html><head><style>${css}</style></head><body>${KNOEPFE}</body></html>`);
      const m = await page.$$eval(".stk button", (bs) => bs.map((b) => ({ t: b.textContent.trim(), h: Math.round(b.getBoundingClientRect().height) })));
      vus += m.length;
      for (const x of m) if (x.h < 44) schlecht.push(`${breite} px « ${x.t} » ${x.h} px`);
      await page.close();
    }
    expect(vus, "garde de vérité : les 6 commandes × 2 largeurs sont mesurées").toBe(12);
    expect(schlecht, "commandes sous 44 px").toEqual([]);
  }, 150000);
  it("la règle ne touche pas les cellules d'un tableau de saisie dense (exemption 185)", () => {
    expect(css).toContain(":is(button,[role=button],.btn,.btn-ghost,.btn-dark,.btn-prim,.linkbtn,.iconbtn,.off-btn):not(td *){min-height:44px;box-sizing:border-box}");
  });
});
