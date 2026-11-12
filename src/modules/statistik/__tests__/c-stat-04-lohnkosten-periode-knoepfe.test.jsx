// ============================================================
//  c-stat 04 (11.11.2026) — PR-gf-f-02 (M2.p-gf-f) : AU LOHN-MONAT, LES ‹ › « Heute »
//  DE LA CARTE « Lohnkosten für die Statistik » ÉTAIENT DES BOUTONS BRUTS.
//
//  `LohnkostenAblage.jsx` monte `PeriodSwitch` dans `<section class="lka">`, hors
//  du conteneur `.stk` dont dépendent toutes ses règles (styles.js:3349-3355,
//  7867-7872). Mesuré par M2 : fond rgb(239,239,239), rayon 0, « ‹ » et « › »
//  21×22 px au bureau, alors que le Wortlaut (185, l.4037) dit : « La loi du pouce
//  (44 px) s'applique PLEINEMENT à tout ce qui COMMANDE … à toutes les largeurs. »
//  Corrigé dans le module : des règles `.lka .st-nav …` au STIL du fichier, avec
//  des jetons seulement (styles.js n'est pas à ce poste).
//  Le banc rend le VRAI `PeriodSwitch` dans le VRAI STIL du fichier, dans Chromium,
//  à 390 / 820 / 1440 px, et mesure chaque bouton de commande.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";
import { PeriodSwitch } from "../components/StatistikBereich.jsx";

const SRC = readFileSync(new URL("../components/LohnkostenAblage.jsx", import.meta.url), "utf8");
const STIL = SRC.match(/const STIL = `([\s\S]*?)`;/)[1];
const JETONS = ":root{--sp-2:8px;--sp-3:12px;--sp-4:16px;--r-m:10px;--linie:#d0d7de;--flaeche:#fff;--tinte:#1f2328;--akzent:#0b5;--auf-akzent:#fff;--fokus:#08f;--mx-ziel:44px}";
let browser;
beforeAll(async () => { browser = await chromium.launch({ args: ["--no-sandbox"] }); }, 120000);
afterAll(async () => { if (browser) await browser.close(); });

const markup = renderToStaticMarkup(<section className="lka"><PeriodSwitch periode="monat" setPeriode={() => {}} anker={new Date("2026-11-11T10:00:00Z")} setAnker={() => {}} /></section>);

describe("c-stat 04 · ‹ › « Heute » de la carte Lohnkosten tiennent la loi du pouce", () => {
  for (const breite of [390, 820, 1440]) {
    it(`${breite} px : trois boutons ≥ 44 × 44, aucun bouton brut du navigateur, pas de débord`, async () => {
      const page = await browser.newPage({ viewport: { width: breite, height: 800 } });
      await page.setContent(`<!doctype html><html><head><style>${JETONS}${STIL}</style></head><body style="margin:0;padding:16px">${markup}</body></html>`);
      const m = await page.$$eval(".lka .st-nav button", (bs) => bs.map((b) => { const r = b.getBoundingClientRect(); const s = getComputedStyle(b);
        return { t: b.textContent, w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundColor, radius: parseFloat(s.borderTopLeftRadius), border: s.borderTopStyle }; }));
      const breiter = await page.evaluate(() => document.documentElement.scrollWidth);
      await page.close();
      expect(m.map((x) => x.t)).toEqual(["‹", "›", "Heute"]);
      for (const x of m) {
        expect(x.w, `${x.t} largeur`).toBeGreaterThanOrEqual(44);
        expect(x.h, `${x.t} hauteur`).toBeGreaterThanOrEqual(44);
        expect(x.bg, `${x.t} fond brut`).not.toBe("rgb(239, 239, 239)");
        expect(x.border, `${x.t} bordure brute`).not.toBe("outset");
        expect(x.radius, `${x.t} rayon`).toBeGreaterThan(0);
      }
      expect(breiter, "pas de défilement horizontal").toBeLessThanOrEqual(breite);
    }, 60000);
  }
});
