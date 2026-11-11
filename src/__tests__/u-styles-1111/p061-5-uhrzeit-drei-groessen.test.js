// VERT : contrôle de P061-5 aux trois tailles (390 / 820 / 1440). La correction est celle de ccd7c8945 (styles.js:15058-15059), déjà dans la candidate du train 30 ; ce banc ne la refait pas, il la garde.
// ============================================================
//  U-STYLES 1111 · P061-5 — l'heure du Kasten se lit entière (Wortlaut 412 :
//  « l'heure garde sa ligne »).
//
//  Le banc d'origine (rev-einsatzsteuerung-1111/p061-5-…) mesure à 1366×768.
//  Celui-ci rejoue le même squelette (chaîne de classes relevée sur l'écran
//  réel, App.jsx:6690-6700) dans les trois tailles de la campagne :
//    · 820 et 1440 : carte de 137 px (vue Detail, la largeur du relevé) ;
//    · 390 : une carte à toute la largeur de l'écran (vue jour du téléphone ;
//      largeur SUPPOSÉE, pas relevée à l'écran), gestes visibles (44 px).
//  Deux mesures par heure : ① scrollWidth ≤ clientWidth (pas d'ellipse) ;
//  ② le bord droit de l'heure reste dans la carte (pas rognée par la carte).
//  Et la règle lue dans le vrai fichier : `.wm-zeit` ne cède pas (flex:0 0
//  auto), `.wm-marke` cède (flex:0 1 auto;overflow:hidden).
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null;
let grund = "";
const HTML_BODY = readFileSync("index.html", "utf8").match(/html,body\{[^}]*\}/)[0];
const INTER = `@font-face{font-family:"Inter";font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${readFileSync("public/fonts/inter-latin.woff2").toString("base64")}) format("woff2")}`;
const ZEITEN = ["07:00-15:00", "20:00-04:30", "08:00-16:00", "06:00-14:00"];

const karte = (zeit) => `<div class="wm-card st-g wm-unvollstaendig" role="button" tabindex="0"><div class="wm-k1">`
  + `<b class="wm-zeit">${zeit}</b><span class="wm-state st-g"><span class="wm-sd"></span></span>`
  + `<span class="wm-marke">3<small>fehlt</small></span>`
  + `<button type="button" class="wm-dup">⧉</button><button type="button" class="wm-dup wm-ztag">⟳</button><button class="wm-del">×</button>`
  + `</div></div>`;
const skelett = (fach) => `<div class="app-bg"><div class="shell"><main class="main"><div class="content"><div class="dispo-plan"><div class="wm wm-dichte-detail"><div class="wm-scroll"><div class="wm-grid wm-zeilen wm-linien">`
  + `<section class="wm-linie wm-zl-rot"><div class="wm-woche" style="display:flex;flex-wrap:wrap">`
  + ZEITEN.map((z) => `<div class="wm-fach wm-fokus" style="${fach}"><div class="wm-zelle">${karte(z)}</div></div>`).join("")
  + `</div></section></div></div></div></div></div></main></div></div>`;

const GROESSEN = [
  { name: "390", viewport: { width: 390, height: 844 }, mobil: true, fach: "width:100%;flex:0 0 100%" },
  { name: "820", viewport: { width: 820, height: 1180 }, mobil: false, fach: "width:137px;flex:0 0 137px" },
  { name: "1440", viewport: { width: 1440, height: 900 }, mobil: false, fach: "width:137px;flex:0 0 137px" },
];

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("u-styles · P061-5 : l'heure du Kasten entière à 390, 820 et 1440", () => {
  it("la règle du vrai fichier : l'heure ne cède pas, la pastille cède", () => {
    const zeit = css.match(/\n\.wm-zeit\{[^}]*\}/)[0];
    const marke = css.match(/\n\.wm-marke\{[^}]*\}/)[0];
    expect(zeit).toContain("flex:0 0 auto");
    expect(marke).toContain("flex:0 1 auto");
    expect(marke).toContain("overflow:hidden");
  });

  for (const g of GROESSEN) {
    it(`${g.name} px : aucune des quatre heures n'est coupée ni rognée par sa carte`, async () => {
      if (!browser) { console.warn("[u-styles P061-5] kein Chromium — Banc übersprungen: " + grund); return; }
      const ctx = await browser.newContext({ viewport: g.viewport, deviceScaleFactor: 1, ...(g.mobil ? { isMobile: true, hasTouch: true } : {}) });
      await ctx.route(/^https?:\/\//, (r) => r.abort());
      const page = await ctx.newPage();
      await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${INTER}${HTML_BODY}${css}</style></head><body>${skelett(g.fach)}</body></html>`);
      await page.evaluate(() => document.fonts.ready);
      if (!g.mobil) await page.mouse.move(0, 0);
      const mass = await page.evaluate(() => [...document.querySelectorAll("b.wm-zeit")].map((b) => {
        const r = b.getBoundingClientRect();
        const k = b.closest(".wm-card").getBoundingClientRect();
        return { zeit: b.textContent, ellipse: b.scrollWidth > b.clientWidth, rausRechts: Math.round(r.right) > Math.round(k.right), breite: Math.round(r.width) };
      }));
      await ctx.close();
      expect(mass).toHaveLength(4);
      for (const m of mass) {
        expect({ zeit: m.zeit, ellipse: m.ellipse, rausRechts: m.rausRechts }).toEqual({ zeit: m.zeit, ellipse: false, rausRechts: false });
        expect(m.breite).toBeGreaterThan(40);
      }
    }, 60000);
  }
});
