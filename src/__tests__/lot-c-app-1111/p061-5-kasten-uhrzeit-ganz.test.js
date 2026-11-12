// P061-5 — repris du parcours 061 (kasten-uhrzeit-abgeschnitten.rouge) : l'heure du Kasten était coupée (« 07:00-15… ») en vue Detail à 1366×768 ; verdi par src/styles.js (.wm-zeit garde sa place, la pastille « fehlt » se rogne).
// ============================================================
//  PARCOURS 061 (Geschäftsführung · Wochenplan) — 11.11.2026.
//
//  Relevé dans l'app locale (build réel, KW 38, 1366×768, vue « Detail ») :
//  la carte du lundi fait 137 px ; `b.wm-zeit` « 07:00-15:00 » a
//  scrollWidth 75 pour clientWidth 71 → l'écran montre « 07:00-15… ». L'heure
//  de fin de la Schicht, l'information première de la carte, est illisible ;
//  pareil pour « 20:00-04:30 » et « 08:00-16:00 ». Cause : `.wm-zeit` est
//  `min-width:0; overflow:hidden; text-overflow:ellipsis` (styles.js:15058),
//  donc c'est l'heure qui cède sa place à la pastille d'état et à « 3 fehlt »
//  (Wortlaut 412 voulait l'inverse : « l'heure garde sa ligne »).
//
//  Comme ext11.ma-mobil-390.test.js : la VRAIE feuille (`css` de styles.js)
//  dans un vrai Chromium, avec le squelette relevé sur l'écran réel (chaîne de
//  classes et contenu de `.wm-k1`, App.jsx:6690-6700), cellule de 137 px.
//  Sans navigateur dans le conteneur, le banc le dit et se tait.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null;
let page = null;
let grund = "";
// index.html:43 — la règle de la page qui pose la police de l'app sur html/body (hors de styles.js).
const HTML_BODY = readFileSync("index.html", "utf8").match(/html,body\{[^}]*\}/)[0];
// La police de l'app, servie par public/fonts (inter.css) : sans elle, le repli système est plus étroit.
const INTER = `@font-face{font-family:"Inter";font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${readFileSync("public/fonts/inter-latin.woff2").toString("base64")}) format("woff2")}`;

const karte = (zeit) => `<div class="wm-card st-g wm-unvollstaendig" role="button" tabindex="0"><div class="wm-k1">`
  + `<b class="wm-zeit">${zeit}</b><span class="wm-state st-g"><span class="wm-sd"></span></span>`
  + `<span class="wm-marke">3<small>fehlt</small></span>`
  + `<button type="button" class="wm-dup">⧉</button><button type="button" class="wm-dup wm-ztag">⟳</button><button class="wm-del">×</button>`
  + `</div></div>`;
const SKELETT = (zeiten) => `<div class="app-bg"><div class="shell"><main class="main"><div class="content"><div class="dispo-plan"><div class="wm wm-dichte-detail"><div class="wm-scroll"><div class="wm-grid wm-zeilen wm-linien">`
  + `<section class="wm-linie wm-zl-rot"><div class="wm-woche" style="display:flex">`
  + zeiten.map((z) => `<div class="wm-fach wm-fokus" style="width:137px;flex:0 0 137px"><div class="wm-zelle">${karte(z)}</div></div>`).join("")
  + `</div></section></div></div></div></div></div></main></div></div>`;

beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String(e && e.message || e).slice(0, 120); }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

describe("parcours 061 · l'heure du Kasten se lit entière dans le Wochenplan (Detail, 1366×768)", () => {
  it("07:00-15:00, 20:00-04:30, 08:00-16:00 et 06:00-14:00 ne sont pas coupées dans une carte de 137 px", async () => {
    if (!page) { console.warn("[parcours 061] kein Chromium — Banc übersprungen: " + grund); return; }
    const zeiten = ["07:00-15:00", "20:00-04:30", "08:00-16:00", "06:00-14:00"];
    await page.setContent(`<!doctype html><html><head><style>${INTER}${HTML_BODY}${css}</style></head><body>${SKELETT(zeiten)}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.mouse.move(0, 0);   // aucun survol : les gestes de la carte restent masqués
    const mass = await page.evaluate(() => [...document.querySelectorAll("b.wm-zeit")].map((b) => ({ t: b.textContent, sw: b.scrollWidth, cw: b.clientWidth })));
    expect(mass).toHaveLength(4);
    for (const m of mass) expect({ zeit: m.t, abgeschnitten: m.sw > m.cw }).toEqual({ zeit: m.t, abgeschnitten: false });
  }, 60000);
});
