// VERT depuis la correction HOTFIX-TEAM-1 (styles.js:12680) — était ROUGE VOULU : au téléphone (≤ 430 px), Team Dispo en plein écran retire la barre du bas (kommRahmen.css §54) mais la cale
// `.mobbar-platz` (64 px, styles.js:12680) reste : la page défile de 64 px de vide sous Team — à verdir par la correction dans
// src/styles.js:12680 (PATCHS-STYLES/HOTFIX-TEAM-1.md).
// ============================================================
//  HOTFIX-TEAM-CSS (ordre de le propriétaire, 11.11 : « hotfix css Team dispo (computer et tel) c'est une catastrophe »).
//  MESURÉ dans l'app locale (vite, ?dev=dispo, 390×844 et 360×740, Kommunikation › Team, plein écran) :
//  .teamapp 0,0,390,844 ; .shell 908 px de haut ; enfants de .shell : main 844 px, nav.mobbar display:none,
//  div.mobbar-platz 0,844,390,64 (display:block) ; document.scrollHeight 908 pour une fenêtre de 844.
//  BANC : la VRAIE feuille (`css` du styles.js jugé), la coque relevée dans l'app (html[data-komm-voll] › .app-bg ›
//  .shell › main + .mobbar-platz + nav.mobbar), plus la règle §54 de kommRahmen.css recopiée (elle retire la barre).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lade, zeile, chromiumStarten, seite, GROESSEN } from "./_feuille.js";

let browser = null, grund = "", css = "";
beforeAll(async () => { ({ css } = await lade("styles.js")); ({ browser, grund } = await chromiumStarten()); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

const P54 = "@media (max-width:760px){html[data-komm-voll] .shell .mobbar{display:none}}";
const html = (voll) => `<!doctype html><html${voll ? " data-komm-voll" : ""}><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0}${css}${P54}</style></head><body>`
  + `<div class="app-bg"><div class="shell"><main class="main"><div class="content"><div id="team" style="height:100dvh"></div></div></main>`
  + `<div class="mobbar-platz no-print" data-anker="mobbar-platz" aria-hidden="true"></div><nav class="mobbar no-print"><button>Team</button></nav></div></div></body></html>`;
async function messen(g, voll) {
  const { ctx, page } = await seite(browser, g, html(voll));
  const m = await page.evaluate(() => { const p = document.querySelector(".mobbar-platz"); const b = document.querySelector(".mobbar");
    return { platz: Math.round(p.getBoundingClientRect().height), leiste: getComputedStyle(b).display, team: Math.round(document.getElementById("team").getBoundingClientRect().height), fenster: window.innerHeight }; });
  await ctx.close();
  return m;
}
const ohne = () => { if (!browser) { console.warn("[u-styles-prep HOTFIX-TEAM-1] kein Chromium — übersprungen: " + grund); return true; } return false; };

describe("HOTFIX-TEAM-1 · Team en plein écran au téléphone : plus de cale vide sous Team", () => {
  it("la règle du fichier jugé : la cale se retire en plein écran, sur la ligne 12680", () => {
    const z = zeile("styles.js", 12680);
    expect(z).toContain(".mobbar-platz{display:block;height:calc(64px + var(--sicher-unten))}");
    expect(z.replace(/\s+/g, "")).toContain("html[data-komm-voll].mobbar-platz{display:none}");
  });
  it("TÉMOIN 390 px, hors plein écran : la cale garde ses 64 px (la barre du bas est là)", async () => {
    if (ohne()) return;
    const m = await messen(GROESSEN[0], false);
    expect(m.platz).toBe(64);
    expect(m.leiste).not.toBe("none");
  });
  for (const vp of [{ width: 390, height: 844 }, { width: 360, height: 740 }]) {
    it(`${vp.width} px, plein écran : barre retirée ET cale retirée (0 px)`, async () => {
      if (ohne()) return;
      const m = await messen({ viewport: vp, mobil: true }, true);
      expect(m.leiste).toBe("none");
      expect(m.team).toBe(m.fenster);
      expect(m.platz, `cale de ${m.platz} px sous Team (fenêtre ${m.fenster})`).toBe(0);
    });
  }
  for (const g of GROESSEN.slice(1)) {
    it(`TÉMOIN ${g.name} px : aucune cale, plein écran ou non`, async () => {
      if (ohne()) return;
      expect((await messen(g, true)).platz).toBe(0);
      expect((await messen(g, false)).platz).toBe(0);
    });
  }
});
