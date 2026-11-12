// ROUGE VOULU — PR-dispo-f-01 (= PR-tl-f-01, déjà ouverte chez A.u-styles : pas de seconde fiche, ce banc la prouve pour la Dispo) : au téléphone (390×844), des champs de saisie gardent une police < 16 px ;
// iOS zoome alors la page à chaque focus. À verdir dans src/styles.js (propriétaire : A.u-styles).
// ============================================================
//  PROFILS 1111 · M2.p-dispo-f · Einsatzleitung · axe F (CSS).
//  La maison a déjà la règle (src/styles.js:4386-4389) :
//    « Téléphone : iOS ZOOME tout champ sous 16px au focus — on l'en empêche »
//    @media(max-width:640px){ .inp{font-size:var(--fs-xl)} … }
//  mais elle ne vise que `.inp` (spécificité 0,1,0) : `.inp.cell`, `.inp.sm`, `.inp.mini` (l.151-156, 14 px),
//  `.inp.ta` (l.1126, 13 px) la battent, et `.fsearch-bar input` (l.541, 15 px), `.datum-feld input` n'y sont pas.
//  Mesuré dans le build de prod, monde de banc, compte Einsatzleitung, 390×844
//  (docs/PROFILS-1111/mesures/dispo-f-css-t30.json) : 131 champs visibles sur 216 sous 16 px,
//  dont le champ de recherche de 42 écrans.
//  Ici : la feuille RÉELLE (`css` de src/styles.js) dans Chromium, 390×844, sans réseau.
//  Correction proposée (une règle, même bloc l.4388) :
//    .inp,.inp.sm,.inp.mini,.inp.cell,.inp.ta,.fsearch-bar input,.datum-feld input,
//    .content input:not([type=checkbox]):not([type=radio]):not([type=range]),.content select,.content textarea{font-size:16px}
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

const FELDER = `
 <div class="app-bg"><div class="shell"><main class="content">
  <input id="einfach" class="inp">
  <div class="fsearch-bar"><input id="suche"></div>
  <div class="fsearch-bar"><input id="lfilter" class="lfilter-feld"></div>
  <input id="sm" class="inp sm">
  <span class="pkx-ist"><input id="mini" class="inp mini"></span>
  <table class="tbl"><tbody><tr><td><input id="cell" class="inp cell"></td></tr></tbody></table>
  <div class="psa-row"><textarea id="ta" class="inp ta"></textarea></div>
  <span class="datum-feld inp leer"><input id="datum" type="date"><span class="datum-anzeige">Datum wählen</span></span>
 </main></div></div>`;

async function groessen(breite, hoehe) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: hoehe }, isMobile: breite < 700, hasTouch: breite < 700 });
  await ctx.route("**/*", (r) => r.abort());   // aucun réseau : la feuille est donnée en ligne
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body>${FELDER}</body></html>`);
  const g = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll("input,textarea")].map((el) => [el.id, parseFloat(getComputedStyle(el).fontSize)])));
  await ctx.close();
  return g;
}

describe("PR-dispo-f-01 · téléphone : aucun champ sous 16 px (pas de zoom iOS au focus)", () => {
  it("témoin : le champ `.inp` simple est déjà à 16 px ou plus à 390 px", async () => {
    const g = await groessen(390, 844);
    expect(g.einfach).toBeGreaterThanOrEqual(16);
  }, 60000);

  it.each([
    ["suche", "champ de recherche de l'écran (.fsearch-bar input)"],
    ["lfilter", "filtre de liste (.fsearch-bar .lfilter-feld)"],
    ["sm", ".inp.sm"],
    ["mini", "Ist-Zeiten de la Durchführung (.inp.mini)"],
    ["cell", "cellule de tableau, Stammdaten et Baustellen-Adressen (.inp.cell)"],
    ["ta", "zone de texte (.inp.ta)"],
  ])("390×844 : %s — %s — police ≥ 16 px", async (id) => {
    const g = await groessen(390, 844);
    expect(g[id], `police calculée de #${id}`).toBeGreaterThanOrEqual(16);
  }, 60000);
});
