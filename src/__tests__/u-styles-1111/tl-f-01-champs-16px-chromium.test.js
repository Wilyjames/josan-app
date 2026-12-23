// Wagon u-styles n°5 · PR-tl-f-01 (M2.chef-profils-b, bus …0eb6 / …v3nl). Le banc statique de M2
// (src/__tests__/profils-1111/tl-f-css.rouge.test.js, branche m2/p-tl-f-1111) reste rouge sur 8 sélecteurs
// parce qu'il ne lit pas la garde `:is(…):not(#ios-zoom)` de styles.js:4389. Ici, les MÊMES 8 sélecteurs
// mesurés par Chromium avec la feuille de la maison : taille calculée ≥ 16 px au téléphone (390) et à la
// tablette tactile (820) ; à 1440 souris, la taille de bureau reste (témoin : la garde ne déborde pas).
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
const FELDER = `
  <input class="inp cell" data-f=".inp.cell"><input class="inp sm" data-f=".inp.sm"><input class="inp mini" data-f=".inp.mini">
  <textarea class="inp" data-f="textarea.inp"></textarea><textarea class="inp ta" data-f=".inp.ta"></textarea>
  <div class="fsearch-bar"><input data-f=".fsearch-bar input"></div>
  <input class="ja-inp" data-f=".ja-inp"><input class="kat-suche" data-f=".kat-suche">`;

let browser;
const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && fs.existsSync(p));   // 23.12 : le Chromium de la machine d'abord
beforeAll(async () => { browser = await chromium.launch(PFAD ? { executablePath: PFAD } : {}); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function groessen(b) {
  const p = await browser.newPage(GERAETE[b]);
  try {
    await p.setContent(`<!doctype html><html data-theme="light" data-fs="norm" data-fs-prozent="100" data-schrift="standard"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${kopf}</style><style>${css}</style><style>${MA_APP_CSS}</style></head><body><div class="shell"><main class="main">${FELDER}</main></div></body></html>`);
    return await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("[data-f]")].map((e) => [e.dataset.f, parseFloat(getComputedStyle(e).fontSize)])));
  } finally { await p.close(); }
}

describe("PR-tl-f-01 · les 8 champs du banc statique de M2, mesurés par Chromium", () => {
  for (const b of [390, 820]) {
    it(`${b} tactile : chaque champ ≥ 16 px (iOS ne zoome pas au focus)`, async () => {
      const g = await groessen(b);
      const klein = Object.entries(g).filter(([, px]) => px < 16);
      expect(Object.keys(g).length).toBe(8);
      expect(klein, `sous 16 px : ${JSON.stringify(klein)}`).toEqual([]);
    }, 30000);
  }
  it("1440 souris : témoin, la garde ne s'applique pas au bureau (au moins un champ reste sous 16 px)", async () => {
    const g = await groessen(1440);
    expect(Object.values(g).some((px) => px < 16)).toBe(true);
  }, 30000);
});
