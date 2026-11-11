// PR-verw-f-01 = PR-tl-f-01 = PR-gf-f-01 = PR-ma-f-01 (M2, 11.11.2026) — VERT depuis src/styles.js:4389 (ligne remplacée : la garde 16 px du téléphone couvre tout champ de texte, spécificité relevée par :not(#ios-zoom), sans !important — le plafond de la feuille ne bouge pas) ; avant : 12 rouges.
//
// La maison a écrit la règle elle-même (src/styles.js, « Téléphone : iOS ZOOME tout champ
// sous 16px au focus — on l'en empêche », @media(max-width:640px){.inp{font-size:var(--fs-xl)}}).
// Elle ne tient que pour un champ `.inp` nu. Mesuré dans l'app fondue (train 30) à 390 px,
// rôles Lagerist / Fuhrpark / Verwaltung : les champs ci-dessous restent sous 16 px —
// le téléphone zoome à chaque recherche de matériel, de véhicule, de Mitarbeiter.
//
// Ce banc MESURE dans Chromium, avec la feuille de la maison (index.html + styles.js),
// à 390 px : la taille calculée de chaque champ. Vert quand tous sont à 16 px ou plus,
// quelle que soit la forme de la correction (règle générale ou classe par classe).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { css } from "../../styles.js";
import { MA_APP_CSS } from "../../styles/ma-app.js";

const kopf = [...fs.readFileSync(path.join(process.cwd(), "index.html"), "utf8").matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("\n");

// [nom, balisage tel que l'écran le rend (chaîne d'ancêtres relevée par la sonde), taille mesurée le 11.11]
const FELDER = [
  ["Material › « Material durchsuchen » (.fsearch-bar input)", `<div class="mat-mod"><div class="fsearch msuche no-print"><div class="fsearch-bar"><input data-f placeholder="Material durchsuchen"></div></div></div>`, 15],
  ["Material-QR › recherche (.fsearch.modnav .fsearch-bar input)", `<div class="sec-b"><div class="fsearch modnav no-print"><div class="fsearch-bar"><input data-f></div></div></div>`, 15],
  ["Fuhrpark › « Mitarbeiter suchen » (.fsearch-bar input.lfilter-feld)", `<div class="fsearch-bar"><input data-f class="lfilter-feld"></div>`, 15],
  ["Josan-Assistent › « Frage an Josan » (input.inp.ja-inp)", `<section class="card ja ja-gross"><div class="ja-eingabe"><input data-f id="assistent-eingabe" class="inp ja-inp"></div></section>`, 14],
  ["Josan-Assistent › « Im Katalog suchen » (.kat-suche)", `<section class="kat-wrap"><div class="kat-leiste"><input data-f class="kat-suche"></div></section>`, 14],
  ["Datencenter / Unterkunft › date (.datum-feld input[type=date])", `<label class="akt-klein"><span class="datum-feld leer"><input data-f type="date"><span class="datum-anzeige">Datum wählen</span></span></label>`, 12],
  ["Stammdaten › cellule de tableau (td > input.inp.cell)", `<table class="tbl"><tbody><tr><td><input data-f class="inp cell"></td></tr></tbody></table>`, 14],
  ["Abwesenheiten › « Monat » (.abw-filter input)", `<div class="abw-filter no-print"><input data-f type="month"></div>`, 14],
  // PR-ma-f-01 (Mitarbeiter, feuille générée ma-app.js chargée après styles.js) : couverts par la même ligne 4389
  ["Mitarbeiter › Profil (.maapp .mx-fld input)", `<div class="maapp"><label class="mx-fld"><input data-f></label></div>`, 15],
  ["Mitarbeiter › Unterschrift (.maapp .mx-fld textarea)", `<div class="maapp"><label class="mx-fld"><textarea data-f></textarea></label></div>`, 15],
  ["Mitarbeiter › Abweichung melden (.maapp input.mam-inp)", `<div class="maapp"><input data-f class="mam-inp"></div>`, 15],
  ["Mitarbeiter › Team, recherche (.maapp .mx-team-suche>input)", `<div class="maapp"><div class="mx-team-suche"><input data-f></div></div>`, 14],
];

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function groesse(html, breite) {
  const p = await browser.newPage({ viewport: { width: breite, height: 844 }, hasTouch: true, isMobile: true });
  try {
    await p.setContent(`<!doctype html><html data-theme="light" data-fs="norm" data-fs-prozent="100" data-schrift="standard"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${kopf}</style><style>${css}</style><style>${MA_APP_CSS}</style></head><body><div class="shell"><main class="main">${html}</main></div></body></html>`);
    return await p.evaluate(() => parseFloat(getComputedStyle(document.querySelector("[data-f]")).fontSize));
  } finally { await p.close(); }
}

describe("PR-verw-f-01 · au téléphone (390 px), aucun champ de saisie sous 16 px", () => {
  it("témoin : un champ `.inp` nu est à 16 px ou plus (la règle de la maison tient)", async () => {
    expect(await groesse(`<input data-f class="inp">`, 390)).toBeGreaterThanOrEqual(16);
  }, 30000);
  for (const [name, html] of FELDER) {
    it(`${name} : 16 px ou plus`, async () => {
      expect(await groesse(html, 390)).toBeGreaterThanOrEqual(16);
    }, 30000);
  }
});
