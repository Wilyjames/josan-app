// ROUGE VOULU : au téléphone, la boîte « KRAFTSTOFF & TANKBELEGE » du Baustellen-Postfach s'ouvre déjà défilée (36 px) : le haut
// de la première carte est caché — à verdir par la correction dans src/styles/scrollFein.js:86 (PATCHS-STYLES/023-F3.md).
// ============================================================
//  Faute F3 du parcours 023 (Einsatzleiter · Kraftstoff, 390×844 ; rapport docs/PARCOURS-1111/023.md, branche
//  a/parcours-023-1111). Squelette repris du banc du parcours : la lucarne `.sec-b:has(>.drow)` (hauteur bornée,
//  styles.js:21199) reçoit `scroll-snap-type:y proximity` (scrollFein.js:85) et seules ses `.drow` sont des points
//  d'arrêt (l.86) ; la première `.drow` vient APRÈS les cartes KPI. Feuille jugée : U_STYLES_PREP_SRC, trois tailles.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, zeile, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", VOILE = "";
beforeAll(async () => { VOILE = (await lade("styles/scrollFein.js")).SCROLL_FEIN_VOILE_CSS; ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const LUCARNE = ".sec-b:has(>.drow){max-height:506px;overflow-y:auto} body{margin:0;font:16px sans-serif}";
const KARTE = (t) => `<div style="height:78px;margin:0 0 12px;border:1px solid #ccc">${t}</div>`;
const html = (kpi) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${LUCARNE}${VOILE}</style></head><body>
<div class="content"><section class="sec"><div class="sec-h">KRAFTSTOFF &amp; TANKBELEGE</div><div class="sec-sub">Genehmigte Kraftstoff-Anfragen dieser Baustelle …</div>
<div class="sec-b" id="box">${kpi ? `<div class="kpis">${KARTE("STRECKE 62 km")}${KARTE("VERBRAUCH 5 L")}${KARTE("KOSTEN •••")}${KARTE("TANKBELEGE 1")}</div><div style="height:96px">Ausgabe (1) · Rückgabe (1)</div>` : ""}
${`<div class="drow" style="height:44px">⛽ P023 Fahrer · 📎 öffnen</div>`.repeat(kpi ? 1 : 20)}</div></section></div></body></html>`;
async function messen(g, kpi = true) {
  const { ctx, page } = await seite(browser, g, html(kpi));
  await page.waitForTimeout(300);
  const st = await page.$eval("#box", (b) => ({ top: b.scrollTop, ueberlauf: b.scrollHeight > b.clientHeight }));
  await ctx.close();
  return st;
}
const ohne = () => { if (!browser) { console.warn("[u-styles-prep 023-F3] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("023-F3 · Baustellen-Postfach, la boîte Kraftstoff s'ouvre en haut", () => {
  it("la règle du fichier jugé : le premier enfant de la lucarne est aussi un point d'arrêt, sur la ligne 86", () => {
    expect(zeile("styles/scrollFein.js", 86)).toBe(".content .sec-b:has(>.drow)>.drow,.content .sec-b:has(>.drow)>:first-child{scroll-snap-align:start}");
  });
  for (const g of GROESSEN) {
    it(`${g.name} px : à l'ouverture, sans aucun geste, la boîte montre son haut (scrollTop 0)`, async () => {
      if (ohne()) return;
      const st = await messen(g);
      expect(st.ueberlauf, "la boîte doit être une lucarne qui déborde, sinon le banc ne prouve rien").toBe(true);
      expect(st.top).toBe(0);
    });
  }
  it("TÉMOIN 390 px : une lucarne faite seulement de lignes .drow s'ouvre en haut (avant comme après)", async () => {
    if (ohne()) return;
    const st = await messen(GROESSEN[0], false);
    expect(st.ueberlauf).toBe(true);
    expect(st.top).toBe(0);
  });
});
