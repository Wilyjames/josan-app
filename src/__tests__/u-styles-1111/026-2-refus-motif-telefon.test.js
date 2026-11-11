// VERT depuis la correction u-styles (était ROUGE VOULU) : au téléphone, le motif du refus de la porte du plan sort de l'écran (cellule « Gemeldet als » étirée à 606 px dans un cadre de 344 px) — à verdir par la correction dans src/styles.js (l.14305, règle .nwahl-refus)
/* global process */
// ============================================================
//  PARCOURS 026 (11.11.2026) — Einsatzleiter · Sperre · téléphone 390×844.
//
//  JOUÉ DANS L'APP (monde de banc, compte einsatzleiter) : Wochenplan ›
//  Woche › carte du jeudi › « Gemeldet als » : une personne au Pflicht-
//  Nachweis échu › Entrée. Le refus s'écrit sous le champ :
//  « ⛔ Dorian Hellmann kann nicht eingeplant werden — Testschein Pflicht
//  (abgelaufen · 01.11.26) ». Au bureau il passe sur deux lignes ; au
//  téléphone l'écran montre « … kann nicht eingeplant werden — T » : le
//  motif (QUELLE pièce, depuis QUAND) est hors du cadre, il faut faire
//  défiler le tableau de côté pour le lire.
//  MESURÉ : .nwahl-refus 606 px, td 622 px, table.k2-team 1265 px,
//  .k2-teamwrap 344 px (overflow:auto). Cause : sous 820 px la table prend
//  `min-width:max-content` (styles.js l.3628) et .nwahl-refus (l.14303-14305)
//  n'a aucune largeur maximale : la phrase entière devient la largeur
//  max-content de la colonne.
//
//  BANC : le CSS RÉEL de l'app (`css` de src/styles.js) et la structure
//  RÉELLE de la cellule (classes relevées dans le DOM de l'app), Chromium.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { css } from "../../styles.js";

const REFUS = "⛔ Bank Person kann nicht eingeplant werden — Testschein Pflicht (abgelaufen · 01.11.26)";
const SEITE = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
<body><div class="content"><div class="dispo-plan"><div class="k2-detail"><div class="bcard k2"><div class="k2-day">
<div class="k2-teamwrap"><table class="k2-team"><thead><tr><th>Funktion</th><th>Gemeldet als</th><th>Abgerechnet als</th><th class="c">🏠</th><th class="c">🚗</th><th></th></tr></thead>
<tbody><tr>
<td><select class="k2-in"><option>150 SA</option></select></td>
<td><span class="nwahl abgelehnt"><span class="nwahl-feld"><input class="nwahl-in k2-in cell" value="Bank Person"></span>
<span class="nwahl-refus" role="status">${REFUS}</span></span></td>
<td><span class="nwahl"><span class="nwahl-feld"><input class="nwahl-in k2-in cell" value="Bank Andere"></span></span></td>
<td class="c"><input type="checkbox"></td><td class="c"><input type="checkbox"></td><td>×</td>
</tr></tbody></table></div></div></div></div></div></div></body></html>`;

let browser;
beforeAll(async () => {
  const { chromium } = await import("playwright");
  browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
}, 120000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(breite, hoehe) {
  const page = await browser.newPage({ viewport: { width: breite, height: hoehe } });
  await page.setContent(SEITE);
  const m = await page.evaluate(() => {
    // comme dans l'app : le champ refusé a le focus, le cadre défile jusqu'à lui
    document.querySelector(".nwahl.abgelehnt input").focus();
    const r = document.querySelector(".nwahl-refus").getBoundingClientRect();
    const w = document.querySelector(".k2-teamwrap").getBoundingClientRect();
    return { refusLinks: r.left, refusRechts: r.right, rahmenLinks: w.left, rahmenRechts: w.right, rahmenBreite: w.width };
  });
  await page.close();
  return m;
}

describe("Parcours 026 · le motif du refus se lit au téléphone sans défiler de côté", () => {
  it("témoin bureau 1366×768 : le motif tient dans le cadre du tableau", async () => {
    const m = await messen(1366, 768);
    expect(m.refusLinks).toBeGreaterThanOrEqual(m.rahmenLinks - 1);
    expect(m.refusRechts).toBeLessThanOrEqual(m.rahmenRechts + 1);
  }, 60000);

  it("ROUGE téléphone 390×844 : le motif entier tient dans le cadre visible du tableau", async () => {
    const m = await messen(390, 844);
    expect(m.refusRechts, `refus ${Math.round(m.refusLinks)}–${Math.round(m.refusRechts)} px, cadre visible jusqu'à ${Math.round(m.rahmenRechts)} px`)
      .toBeLessThanOrEqual(m.rahmenRechts + 1);
    expect(m.refusLinks).toBeGreaterThanOrEqual(m.rahmenLinks - 1);
  }, 60000);
});
