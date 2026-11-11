// ROUGE VOULU : au téléphone (390 px), le libellé « GRUND (PFLICHT — DIE SCHICHT WIRD NICHT VERGÜTET) » du constat « Nicht
// durchgeführt » est coupé (white-space:nowrap de .kf-k, 347 px de texte dans 315) — à verdir par la correction dans
// src/styles.js:3045 (PATCHS-STYLES/051-F6.md).
// ============================================================
//  Faute F6 du parcours 051 (Lohnbuchhaltung · Durchführung, 390×844 ; rapport docs/PARCOURS-1111/051.md, branche
//  a/parcours-051-1111). C'est la phrase qui dit la conséquence pour la paie : elle doit se lire entière. Squelette repris
//  du banc du parcours (DurchfuehrungBoard.jsx:613-614 : `.kf-lt-form` > `label.kf-k`, carte de 315 px utiles à 390).
//  Feuille jugée : `css` du styles.js de U_STYLES_PREP_SRC ; trois tailles (820 et 1440 : la carte est assez large, témoins).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, zeile, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", css = "";
beforeAll(async () => { ({ css } = await lade("styles.js")); ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const html = (breite, text) => `<!doctype html><html lang="de"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>
<div style="width:${breite}px" id="karte"><div class="kf-item"><div class="kf-lt-form no-print"><label class="kf-k" id="l">${text}</label><select class="inp"><option>— Grund wählen —</option></select></div></div></div></body></html>`;
async function messen(g, breite, text = "Grund (Pflicht — die Schicht wird nicht vergütet)") {
  const { ctx, page } = await seite(browser, g, html(breite, text));
  const m = await page.evaluate(() => { const l = document.getElementById("l"); const r = l.getBoundingClientRect(); return { sw: l.scrollWidth, cw: l.clientWidth, hoehe: Math.round(r.height), ws: getComputedStyle(l).whiteSpace }; });
  await ctx.close();
  return m;
}
const ohne = () => { if (!browser) { console.warn("[u-styles-prep 051-F6] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("051-F6 · Durchführung — le motif obligatoire se lit en entier", () => {
  it("la règle du fichier jugé : `.kf-lt-form>label.kf-k{white-space:normal}`, à la fin de la ligne 3045", () => {
    expect(zeile("styles.js", 3045).endsWith(".kf-lt-form>label.kf-k{white-space:normal}")).toBe(true);
  });
  it("390 px : le libellé ne déborde pas de sa carte (315 px utiles mesurés dans l'app)", async () => {
    if (ohne()) return;
    const m = await messen(GROESSEN[0], 315);
    expect(m.sw, `texte de ${m.sw} px dans une boîte de ${m.cw} px (white-space:${m.ws})`).toBeLessThanOrEqual(m.cw);
  });
  it("TÉMOIN 390 px : un libellé court reste sur une ligne", async () => {
    if (ohne()) return;
    const m = await messen(GROESSEN[0], 315, "Grund");
    expect(m.sw).toBeLessThanOrEqual(m.cw);
    expect(m.hoehe).toBeLessThan(24);
  });
  for (const g of GROESSEN.slice(1)) {
    it(`TÉMOIN ${g.name} px : dans une carte de 560 px le libellé tient sur une ligne`, async () => {
      if (ohne()) return;
      const m = await messen(g, 560);
      expect(m.sw).toBeLessThanOrEqual(m.cw);
      expect(m.hoehe).toBeLessThan(24);
    });
  }
});
