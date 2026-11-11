// ROUGE VOULU : au téléphone, le motif du refus de la porte du plan (NamensWahl, « Gemeldet als ») sort du cadre du tableau
// (.nwahl-refus 606 px dans .k2-teamwrap de 344 px) — à verdir par la correction dans src/styles.js:14305 (PATCHS-STYLES/026-2.md).
// ============================================================
//  Faute 026-2 (parcours 026, Einsatzleiter · Sperre · 390×844 ; rapport docs/PARCOURS-1111/026.md, branche
//  a/parcours-026-1111). Squelette repris du banc du parcours (classes relevées dans le DOM de l'app) ; ici la feuille
//  jugée est celle de U_STYLES_PREP_SRC, dans les trois tailles 390 / 820 / 1440.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, zeile, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", css = "";
beforeAll(async () => { ({ css } = await lade("styles.js")); ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const REFUS = "⛔ Bank Person kann nicht eingeplant werden — Testschein Pflicht (abgelaufen · 01.11.26)";
const html = () => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head>
<body><div class="content"><div class="dispo-plan"><div class="k2-detail"><div class="bcard k2"><div class="k2-day">
<div class="k2-teamwrap"><table class="k2-team"><thead><tr><th>Funktion</th><th>Gemeldet als</th><th>Abgerechnet als</th><th class="c">🏠</th><th class="c">🚗</th><th></th></tr></thead>
<tbody><tr>
<td><select class="k2-in"><option>150 SA</option></select></td>
<td><span class="nwahl abgelehnt"><span class="nwahl-feld"><input class="nwahl-in k2-in cell" value="Bank Person"></span>
<span class="nwahl-refus" role="status">${REFUS}</span></span></td>
<td><span class="nwahl"><span class="nwahl-feld"><input class="nwahl-in k2-in cell" value="Bank Andere"></span></span></td>
<td class="c"><input type="checkbox"></td><td class="c"><input type="checkbox"></td><td>×</td>
</tr></tbody></table></div></div></div></div></div></div></body></html>`;
async function messen(g) {
  const { ctx, page } = await seite(browser, g, html());
  const m = await page.evaluate(() => {
    document.querySelector(".nwahl.abgelehnt input").focus();   // comme dans l'app : le champ refusé a le focus, le cadre défile jusqu'à lui
    const r = document.querySelector(".nwahl-refus").getBoundingClientRect();
    const w = document.querySelector(".k2-teamwrap").getBoundingClientRect();
    return { links: Math.round(r.left), rechts: Math.round(r.right), breite: Math.round(r.width), hoehe: Math.round(r.height), rahmenLinks: Math.round(w.left), rahmenRechts: Math.round(w.right) };
  });
  await ctx.close();
  return m;
}
const ohne = () => { if (!browser) { console.warn("[u-styles-prep 026-2] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("026-2 · le motif du refus se lit au téléphone sans défiler de côté", () => {
  it("la règle du fichier jugé : .nwahl-refus a une largeur maximale sous 820 px, sur la ligne 14305", () => {
    expect(zeile("styles.js", 14305).replace(/\s+/g, "")).toMatch(/overflow-wrap:break-word\}@media\(max-width:820px\)\{\.nwahl-refus\{max-width:min\(22rem,80vw\)\}\}/);
  });
  it("390 px : le motif entier tient dans le cadre visible du tableau", async () => {
    if (ohne()) return;
    const m = await messen(GROESSEN[0]);
    expect(m.rechts, `refus ${m.links}–${m.rechts} px, cadre visible jusqu'à ${m.rahmenRechts} px`).toBeLessThanOrEqual(m.rahmenRechts + 1);
    expect(m.links).toBeGreaterThanOrEqual(m.rahmenLinks - 1);
  });
  for (const g of GROESSEN.slice(1)) {
    it(`${g.name} px : le motif tient dans le cadre du tableau`, async () => {
      if (ohne()) return;
      const m = await messen(g);
      console.log(`[026-2] ${g.name} px : refus ${m.breite}×${m.hoehe} à ${m.links}–${m.rechts}, cadre ${m.rahmenLinks}–${m.rahmenRechts}`);
      expect(m.rechts).toBeLessThanOrEqual(m.rahmenRechts + 1);
      expect(m.links).toBeGreaterThanOrEqual(m.rahmenLinks - 1);
    });
  }
});
