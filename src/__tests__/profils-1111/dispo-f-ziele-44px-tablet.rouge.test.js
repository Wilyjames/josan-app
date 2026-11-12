// ROUGE VOULU — PR-dispo-f-04 : à la tablette tactile (820×1180, pointer:coarse), deux cibles gardent une
// largeur < 44 px : l'étoile « Favorit » du fil d'Ariane (28 px, sur CHAQUE écran) et le bouton-icône « ✎ »
// des tableaux (`.linkbtn`, 10 px). À verdir dans src/styles.js (propriétaire : A.u-styles).
// ============================================================
//  PROFILS 1111 · M2.p-dispo-f · Einsatzleitung · axe F (CSS).
//  La hauteur est déjà à 44 px (règle tactile) ; la LARGEUR ne l'est qu'au téléphone :
//    src/styles.js:18865-18867  @media screen and (max-width:640px){ .nav-faden-stern{min-height:var(--tap);min-width:var(--tap)} }
//    src/styles.js:4390         @media(max-width:640px){ .linkbtn{min-height:32px;padding:4px 2px} }
//  Mesuré dans le build de prod (docs/PROFILS-1111/mesures/dispo-f-css-t30.json, 820×1180) :
//    étoile 28×44 sur 35 écrans ; « ✎ » 10×44 (Auto ↔ Mitarbeiter, Führerscheine).
//  Ici : la feuille RÉELLE (`css` de src/styles.js) dans Chromium tactile, sans réseau.
//  Correction proposée : l.18865 → `@media screen and (max-width:640px),(pointer:coarse){`
//    et, même bloc : `.linkbtn{min-width:var(--tap);min-height:var(--tap)}`.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser;
beforeAll(async () => { browser = await chromium.launch({ args: ["--no-sandbox", "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-default-apps", "--disable-dev-shm-usage"] }); }, 120000);
afterAll(async () => { if (browser) await browser.close(); });

const SEITE = `<div class="app-bg"><div class="shell"><main class="content">
  <nav class="nav-faden"><ol><li><button class="nav-faden-teil">Fuhrpark</button></li></ol>
    <button id="stern" class="nav-faden-stern">☆</button><button class="nav-faden-link">Link kopieren</button></nav>
  <table class="tbl"><tbody><tr><td>x</td><td class="no-print"><button id="stift" class="linkbtn">✎</button></td></tr></tbody></table>
 </main></div></div>`;

async function masse(viewport, tactile) {
  const ctx = await browser.newContext({ viewport, hasTouch: tactile, isMobile: viewport.width < 700 });
  await ctx.route("**/*", (r) => r.abort());
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body>${SEITE}</body></html>`);
  const m = await page.evaluate(() => ({ grob: matchMedia("(pointer:coarse)").matches,
    ...Object.fromEntries(["stern", "stift"].map((id) => { const r = document.getElementById(id).getBoundingClientRect(); return [id, { w: Math.round(r.width), h: Math.round(r.height) }]; })) }));
  await ctx.close();
  return m;
}

describe("PR-dispo-f-04 · tablette tactile : cibles ≥ 44 px en largeur aussi", () => {
  it("témoin : au téléphone 390×844, l'étoile et le « ✎ » font déjà 44 px de large", async () => {
    const m = await masse({ width: 390, height: 844 }, true);
    expect(m.stern.w).toBeGreaterThanOrEqual(44);
    expect(m.stift.w).toBeGreaterThanOrEqual(44);
  }, 60000);

  it("820×1180 tactile : l'étoile « Favorit » du fil fait ≥ 44 px de large", async () => {
    const m = await masse({ width: 820, height: 1180 }, true);
    expect(m.grob, "le contexte est bien tactile").toBe(true);
    expect(m.stern.w, "largeur de .nav-faden-stern").toBeGreaterThanOrEqual(44);
  }, 60000);

  it("820×1180 tactile : le bouton-icône « ✎ » d'un tableau fait ≥ 44 px de large", async () => {
    const m = await masse({ width: 820, height: 1180 }, true);
    expect(m.stift.w, "largeur de td > .linkbtn").toBeGreaterThanOrEqual(44);
  }, 60000);
});
