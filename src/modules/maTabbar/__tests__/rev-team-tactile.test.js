// ============================================================
//  11.11.2026 · REVUE maTabbar (T3 de l'audit) — AU BUREAU TACTILE, DANS TEAM, LE MENU DE GAUCHE NE REVENAIT JAMAIS.
//  maquette-tabbar.css:37-41 (hotfix du 09.11) retire le menu dans Team et ne le fait revenir qu'au SURVOL du liseré
//  de --sp-1 ou au focus clavier visible. Sur un écran tactile ≥ 1024 px (tablette en paysage) il n'y a ni survol
//  ni Tab : obtenu → menu à x = −228 pour toujours, aucune navigation pour quitter Team ; attendu → sans pointeur
//  qui survole (hover:none), le menu reste en place comme hors de Team. Avec une souris : le hotfix est inchangé.
//  Banc de COMPORTEMENT : Chromium réel, la feuille réelle, la position mesurée (getBoundingClientRect).
//  Mutant tué : la règle sans « (hover:hover) » → ① rougit.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { readFileSync } from "node:fs";

const CSS = readFileSync("src/modules/maTabbar/maquette-tabbar.css", "utf8");
const SEITE = `<!doctype html><html><head><style>
:root{--sp-1:4px;--sp-2:8px;--sp-3:12px;--sp-5:20px;--sp-6:24px;--sp-7:28px;--mx-nacht:#123}
body{margin:0}.maapp{display:flex;flex-direction:column}.maapp .mx-side{width:232px;box-sizing:border-box}
${CSS}</style></head><body><div class="maapp"><aside class="mx-side"><nav><button>Heute</button><button>Team</button></nav></aside>
<div class="macontent"><div class="mx-team-dk">Liste</div></div></div></body></html>`;

let browser;
beforeAll(async () => { browser = await chromium.launch(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

async function messen(kontextOpt) {
  const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, ...kontextOpt });
  const page = await ctx.newPage();
  await page.setContent(SEITE);
  const r = await page.evaluate(() => ({
    links: document.querySelector(".mx-side").getBoundingClientRect().left,
    pad: getComputedStyle(document.querySelector(".maapp")).paddingLeft,
    hover: matchMedia("(hover:hover)").matches,
  }));
  await ctx.close();
  return r;
}

describe("Team au bureau : tactile contre souris", () => {
  it("① tablette tactile en paysage (hover:none) : le menu reste à l'écran et la colonne lui garde sa place", async () => {
    const r = await messen({ hasTouch: true, isMobile: true });
    expect(r.hover).toBe(false);
    expect(r.links).toBe(0);
    expect(r.pad).toBe("232px");
  });
  it("② avec une souris (hover:hover) : le hotfix du 09.11 est inchangé — retiré, liseré de --sp-1", async () => {
    const r = await messen({});
    expect(r.hover).toBe(true);
    expect(r.links).toBe(-228);
    expect(r.pad).toBe("4px");
  });
});
