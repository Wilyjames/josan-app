// ROUGE VOULU : dans un fil de Team du Mitarbeiter, un mot long sans espace (lien collé, 200 caractères) donne une bulle plus
// large que le fil : le début du message est hors écran — à verdir par la correction dans src/styles/ma-app.js:1615
// (PATCHS-STYLES/P007-2.md).
// ============================================================
//  Faute P007-2 (parcours 007, Mitarbeiter · Team › Disposition ; rapport docs/PARCOURS-1111/007.md, branche
//  a/parcours-007-1111 : bulle ~1660 px, bord gauche à −1300 px). Cause : `overflow-wrap:break-word` ne réduit pas la
//  largeur min-content d'un élément flex ; `.mx-bb` (colonne flex) ne rétrécit pas. Squelette : la chaîne de classes de
//  DispoFaden.jsx:70-95, TeamFil.jsx:93-120, TeamGruppe.jsx:24-57 (.maapp › .mx-chat.<fil> › .mx-msgs › .mx-bm[.me] › .mx-bb › .mx-txt).
//  La correction NE PASSE PAS par « overflow-wrap:anywhere » (proposé par le rapport) : la maison l'interdit sur du texte
//  (v10.ein-wort-bricht-nicht-in-der-mitte, ordre de Wilfrid du 13.09 ; e451f88a2 l'a retiré de cette même ligne). La bulle
//  est bornée à la largeur de sa rangée (max-width:100%), et break-word coupe alors le mot dans la bulle.
//  Feuilles jugées : `css` de styles.js + MA_APP_CSS de U_STYLES_PREP_SRC ; trois tailles.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, zeile, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", blatt = "";
beforeAll(async () => { blatt = (await lade("styles.js")).css + "\n" + (await lade("styles/ma-app.js")).MA_APP_CSS; ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const LANG = "https://beispiel.invalid/" + "abcdefghij".repeat(18);
const html = (fil, text) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}${blatt}</style></head><body>
<div class="maapp"><div class="mx-chat ${fil}" style="height:600px;--c:#8a6d1c"><div class="mx-msgs" id="msgs">
<div class="mx-bm"><span class="mx-who">Disposition</span><div class="mx-bb" id="von"><span class="mx-txt">${text}</span><span class="mx-tm2">Allgemein · 08:12</span></div></div>
<div class="mx-bm me mx-me"><div class="mx-bb" id="ich"><span class="mx-txt">${text}</span><span class="mx-tm2">Allgemein · 08:13</span></div></div>
</div></div></div></body></html>`;
async function messen(g, fil, text) {
  const { ctx, page } = await seite(browser, g, html(fil, text));
  const m = await page.evaluate(() => { const f = document.getElementById("msgs").getBoundingClientRect(); const b = (id) => { const r = document.getElementById(id).getBoundingClientRect(); return { links: Math.round(r.left), rechts: Math.round(r.right), breite: Math.round(r.width) }; };
    return { fil: { links: Math.round(f.left), rechts: Math.round(f.right) }, von: b("von"), ich: b("ich"), seite: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
  await ctx.close();
  return m;
}
const drin = (m) => { for (const k of ["von", "ich"]) { expect(m[k].links, `bulle « ${k} » ${m[k].links}–${m[k].rechts} px, fil ${m.fil.links}–${m.fil.rechts}`).toBeGreaterThanOrEqual(m.fil.links - 1); expect(m[k].rechts, `bulle « ${k} » ${m[k].links}–${m[k].rechts} px, fil ${m.fil.links}–${m.fil.rechts}`).toBeLessThanOrEqual(m.fil.rechts + 1); } };
const ohne = () => { if (!browser) { console.warn("[u-styles-prep P007-2] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("P007-2 · la bulle d'un mot très long reste dans le fil", () => {
  it("la règle du fichier jugé (ligne 1615) : la bulle est bornée à son fil, le mot se coupe par break-word — jamais « anywhere »", () => {
    const z = zeile("styles/ma-app.js", 1615);
    expect(z).toContain(".maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra) .mx-txt{line-height:1.6;overflow-wrap:break-word;hyphens:none}");
    expect(z).toContain(".maapp :is(.mx-team-fil,.mx-team-dispo,.mx-team-sakra,.mx-team-gruppe,.mx-team-alle) .mx-bb{max-width:100%;box-sizing:border-box}");
    expect(z).toContain(".maapp :is(.mx-team-gruppe,.mx-team-alle) .mx-txt{overflow-wrap:break-word}");
    expect(z).not.toContain("anywhere");   // v10.ein-wort-bricht-nicht-in-der-mitte (Wilfrid, 13.09) ; e451f88a2 l'a déjà retiré une fois d'ici
  });
  it("TÉMOIN 390 px : un message ordinaire tient dans le fil Disposition", async () => {
    if (ohne()) return;
    drin(await messen(GROESSEN[0], "mx-team-dispo", "Kannst du morgen eine Stunde früher kommen?"));
  });
  for (const g of GROESSEN) for (const fil of ["mx-team-dispo", "mx-team-fil", "mx-team-sakra", "mx-team mx-team-gruppe"]) {
    it(`${g.name} px · ${fil} : un mot de 200 caractères se coupe, la bulle reste dans le fil`, async () => {
      if (ohne()) return;
      drin(await messen(g, fil, LANG));
    });
  }
});
