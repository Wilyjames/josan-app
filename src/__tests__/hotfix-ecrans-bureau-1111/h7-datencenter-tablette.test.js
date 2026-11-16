// ============================================================
//  rev-datencenter 1111 · H7 — banc repris par HOTFIX-ECRANS bureau (11.11) — rouge sur fddbebab1e, vert avec src/styles/bueroEcrans.js.
//  Ce fichier ne porte PAS le suffixe .test.js : il n'entre pas dans la suite tant que la
//  feuille n'est pas corrigée. Pour le jouer :
//    cp …/h7-tablette-aktionen-spalte.rouge.js …/h7-tablette-aktionen-spalte.test.js && npx vitest run <ce fichier>
//
//  LE RELEVÉ (Playwright contre `npx vite`, ?dev=dispo, profil Administrator, réseau coupé hors
//  127.0.0.1, tactile) — Datencenter, onglet « Dokumente », 29 pièces de la démo :
//    820×1180 et 768×1024 : la colonne « Aktionen » fait 81 px ; ses six gestes (Ansehen, Details,
//    Dokument-Ansicht, Prüfen, Bearbeiten, 🗑), chacun à 44 px de haut au doigt, s'empilent en
//    colonne → une ligne de 335 px (268 en moyenne) ; la boîte de 560 px montre 2,1 pièces sur 29.
//    Le tableau fait 904 px dans 750 : la colonne des gestes naît hors de l'écran.
//  ATTENDU : au doigt, entre 621 et 1100 px, une ligne du Datencenter ne dépasse pas trois
//  rangées de gestes (≤ 180 px).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { existsSync } from "node:fs";
import process from "node:process";
import { css } from "../../styles.js";

const PFAD = [process.env.CHROME_PATH, "/opt/pw-browsers/chromium"].find((p) => p && existsSync(p));
let browser = null; let page = null; let grund = "";
beforeAll(async () => {
  try {
    const { chromium } = await import("playwright");
    browser = await chromium.launch({ ...(PFAD ? { executablePath: PFAD } : {}), args: ["--headless", "--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, deviceScaleFactor: 1 });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    page = await ctx.newPage();
  } catch (e) { grund = String((e && e.message) || e).split("\n")[0]; }
}, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const ZEILE = `<tr><td data-l="Kategorie">📤 Ausgangsdokumente</td><td class="b" data-l="Dokument">Josan_LNW-INFRAGO_dok-demo-lnw-02.11-08.11.26-0_v1.pdf</td>
<td data-l="Zuordnung">LNW-INFRAGO · Version 1</td><td data-l="Datum">11.11.26</td><td data-l="Von">Demo</td>
<td class="no-print" data-l="Stand"><select class="inp sm"><option>● Neu</option></select></td>
<td class="no-print" data-l="Aktionen"><div class="kf-lt-akt"><button class="linkbtn">👁 Ansehen</button> <button class="linkbtn">ⓘ Details</button> <button class="linkbtn">📤 Dokument-Ansicht</button> <button class="linkbtn">🔍 Prüfen</button> <button class="linkbtn">✎ Bearbeiten</button> <button class="linkbtn del">🗑</button></div></td></tr>`;
const SEITE = `<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
<body><div class="shell"><main class="main"><div class="content"><div class="kf-lt rf-dispo-datencenter" data-anker="datencenter"><section class="sec"><div class="sec-b">
<div class="dz-tabelle"><div class="table-scroll tbl-karten"><table class="tbl"><thead><tr><th>Kategorie</th><th>Dokument</th><th>Zuordnung</th><th>Datum</th><th>Von</th><th>Stand</th><th>Aktionen</th></tr></thead>
<tbody>${ZEILE.repeat(6)}</tbody></table></div></div></div></section></div></div></main></div></body></html>`;

describe("H7 — Datencenter à la tablette : la ligne ne s'empile pas en six rangées de gestes", () => {
  for (const [w, h] of [[820, 1180], [768, 1024]]) {
    it(`${w}×${h}, au doigt : une ligne ≤ 180 px`, async (ctx) => {
      if (!page) { ctx.skip(); return; }
      await page.setViewportSize({ width: w, height: h });
      await page.setContent(SEITE);
      const m = await page.evaluate(() => { const tr = document.querySelector("tbody tr"); const b = document.querySelector("tbody .linkbtn");
        return { zeile: Math.round(tr.getBoundingClientRect().height), knopf: Math.round(b.getBoundingClientRect().height), grob: matchMedia("(pointer:coarse)").matches }; });
      expect(m.knopf, "le geste garde sa cible de 44 px au doigt").toBeGreaterThanOrEqual(44);
      expect(m.zeile, `ligne de ${m.zeile} px`).toBeLessThanOrEqual(180);
    }, 30000);
  }
  it("le navigateur est là (sinon le banc se tait, il ne ment pas)", () => { expect(grund).toBe(""); });
});
