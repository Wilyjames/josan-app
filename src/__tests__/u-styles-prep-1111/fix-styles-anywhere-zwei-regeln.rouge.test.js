// ROUGE VOULU : deux règles de TEXTE posées par a/fix-styles-1111 (P005-06 `.antr-detail`, styles.js:871 ; P065-G4 `.kf-item-g`,
// styles.js:2805) emploient `overflow-wrap:anywhere`, que la maison interdit sur des mots (banc
// src/__tests__/v10.ein-wort-bricht-nicht-in-der-mitte.test.js, rouge depuis 8886bbb4b0) — à verdir par la correction dans
// src/styles.js:871 et :2805 (PATCHS-STYLES/FIX-STYLES-ANYWHERE.md).
// ============================================================
//  Ordre de Wilfrid du 13.09.2026 : « un mot ne se coupe pas en deux » — « anywhere » rend la largeur minimale de la boîte
//  égale à UN caractère ; « break-word » garde la coupure de secours sans écraser la colonne.
//  Ce banc tient les deux bouts sur la feuille jugée (U_STYLES_PREP_SRC) :
//   ① aucune des deux règles n'emploie « anywhere » (lu dans la feuille CONSTRUITE, comme le banc v10) ;
//   ② la correction d'origine tient toujours : un mot de 400 / 600 caractères se replie dans sa carte, aux trois tailles
//      (squelettes des bancs parcours-065-1111/g4… et parcours-005-1111/p005-06…). ② est vert avant ET après : c'est ① qui rougit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", css = "";
beforeAll(async () => { ({ css } = await lade("styles.js")); ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const regel = (sel) => [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, " ").replace(/^[\s\S]*\*\//, "").trim() === sel).map((m) => m[2]).join(";");
const LANG = "x".repeat(400);
const g4 = `<div class="shell"><main class="main"><div class="content"><div class="kf-lt antrag-dispo-split rf-komm rf-komm-antr"><section class="sec antrag-einzeln vorschuss"><div class="sec-b"><div class="kf-liste">`
  + `<div class="kf-item rot" id="karte"><div class="kf-item-h"><b class="kf-item-t">💶 Vorschuss — Erfunden Eins</b><span class="grow"></span><span class="kf-chip rot">abgelehnt</span></div>`
  + `<div class="kf-item-g" id="text">📝 Bitte erst mit Lohn klären 🙏 ${LANG} — Geschäftsführung</div></div></div></div></section></div></div></main></div>`;
const p005 = `<div class="content"><div class="sec"><div class="sec-b"><div class="antr-item" id="karte"><span class="grow"><b>Urlaub</b><span class="antr-detail" id="text">${LANG}${LANG.slice(0, 200)}</span></span><span class="badge st-g" id="pastille">EINGEREICHT</span></div></div></div></div>`;
async function messen(g, body) {
  const { ctx, page } = await seite(browser, g, `<!doctype html><html data-theme="light"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${body}</body></html>`);
  const m = await page.evaluate(() => { const k = document.getElementById("karte").getBoundingClientRect(), t = document.getElementById("text"), p = document.getElementById("pastille");
    return { sw: t.scrollWidth, cw: t.clientWidth, textRechts: Math.round(t.getBoundingClientRect().right), karteRechts: Math.round(k.right), pastilleRechts: p ? Math.round(p.getBoundingClientRect().right) : null }; });
  await ctx.close();
  return m;
}
const ohne = () => { if (!browser) { console.warn("[u-styles-prep FIX-STYLES-ANYWHERE] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("FIX-STYLES-ANYWHERE · P005-06 et P065-G4 sans « anywhere »", () => {
  it("① `.antr-detail` : coupure de secours par break-word, pas anywhere", () => {
    expect(regel(".antr-detail")).toContain("overflow-wrap:break-word");
    expect(regel(".antr-detail")).not.toContain("anywhere");
  });
  it("① `.kf-item-g` : coupure de secours par break-word, pas anywhere", () => {
    expect(regel(".kf-item-g")).toContain("overflow-wrap:break-word");
    expect(regel(".kf-item-g")).not.toContain("anywhere");
  });
  for (const g of GROESSEN) {
    it(`② ${g.name} px : le motif de 400 caractères d'un Antrag reste dans sa carte (P065-G4)`, async () => {
      if (ohne()) return;
      const m = await messen(g, g4);
      expect(m.sw, `texte ${m.sw} px dans ${m.cw} px`).toBeLessThanOrEqual(m.cw + 1);
      expect(m.textRechts).toBeLessThanOrEqual(m.karteRechts + 1);
    });
    it(`② ${g.name} px : l'Anmerkung de 600 caractères ne pousse pas la pastille hors de la carte (P005-06)`, async () => {
      if (ohne()) return;
      const m = await messen(g, p005);
      expect(m.sw, `texte ${m.sw} px dans ${m.cw} px`).toBeLessThanOrEqual(m.cw + 1);
      expect(m.pastilleRechts).toBeLessThanOrEqual(m.karteRechts + 1);
    });
  }
});
