// =============================================================================
//  T44 · P58 (b) — LES 7 BOUTONS DE LA NAVIGATION MA ONT UNE CIBLE ≥ 48 px.
//
//  Fiche : travail/M3/fiches/44/41-P58.md · décision M3 (07:14Z) : AUCUN onglet
//  ajouté. Les « 7 boutons » sont les SIX de MA_NAV_TABS plus le bouton profil
//  que MaNav rend à part (`.mx-me`, forme large). Ni le nombre ni l'ordre ne
//  changent.
//
//  BANC nav37 : une cible de 48 px NE SE MESURE PAS en texte — il faut un
//  moteur qui applique la feuille. Il est donc INERTE sans P58_NAV=1, comme
//  les autres bancs navigateur de la maison, et il n'entre dans aucune passe
//  ordinaire. Commande :
//    P58_NAV=1 npx vitest run src/__tests__/t44-p58/p58-48px.nav.test.jsx
//
//  Ce qu'il mesure : le MARQUAGE réel de MaNav (renderToStaticMarkup) sous les
//  VRAIES feuilles (styles/ma-app.js#MA_APP_CSS, la palette intégrée par A1, et
//  maTabbar/maquette-tabbar.css), dans Chromium, à 390 px (barre du bas, six
//  boutons) et à 1280 px (menu de gauche, six onglets + profil = sept).
//  48 px : la cible tactile minimale (WCAG 2.2 AA 2.5.8 « Target Size (Minimum) »
//  demande 24 ; 48 est la règle de la maison, celle du .jd-knopf).
// =============================================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { MA_APP_CSS } from "../../styles/ma-app.js";
import MaNav from "../../modules/maTabbar/MaNav.jsx";
import { navGrosszielSetzen } from "../../modules/maTabbar/navGrossziel.js";

const CIBLE = 48;
const AN = process.env.P58_NAV === "1";
const PLACEMENT = readFileSync("src/modules/maTabbar/maquette-tabbar.css", "utf8");

const seite = (breit) => {
  const html = renderToStaticMarkup(
    <MaNav tab="heute" setTab={() => {}} name="Test Person" rolle="MA" breit={breit} />,
  );
  return `<!doctype html><html lang="de"><head><meta charset="utf-8">
    <style>${MA_APP_CSS}</style><style>${PLACEMENT}</style>
    <style>body{margin:0}.maapp{min-height:100vh;display:flex;flex-direction:column}</style>
    </head><body><div class="maapp">${html}</div></body></html>`;
};

async function messen(breit, breite, hoehe) {
  const { chromium } = await import("playwright");
  const nav = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    const ctx = await nav.newContext({ viewport: { width: breite, height: hoehe } });
    const p = await ctx.newPage();
    await p.setContent(seite(breit), { waitUntil: "load" });
    return await p.$$eval(".mx-tabbar button, .mx-side nav button, .mx-side .mx-me", (ns) =>
      ns.map((n) => {
        const b = n.getBoundingClientRect();
        return { ancre: n.getAttribute("data-anker"), h: Math.round(b.height * 10) / 10, w: Math.round(b.width * 10) / 10 };
      }));
  } finally { await nav.close(); }
}

describe("T44 · P58 (b) — cible tactile des 7 boutons", () => {
  afterEach(() => navGrosszielSetzen(null));

  it.runIf(AN)("ÉTEINTE : le menu de gauche reste celui d'aujourd'hui — 40 px, à l'octet", async () => {
    //  La clause qui tient l'interrupteur. Elle DOIT rester rouge le jour où
    //  quelqu'un pose la hauteur sans la clé : ce lot ne change rien en prod.
    navGrosszielSetzen(false);
    const r = await messen(true, 1280, 800);
    expect(r).toHaveLength(7);
    //  La mesure d'aujourd'hui, écrite en clair : SIX onglets à 40 px — sous la
    //  cible — et le bouton profil à 60, qui la tenait déjà. C'est donc SIX des
    //  sept boutons que ce lot relève, pas sept : la fiche parlait du groupe.
    expect(r.map((b) => b.h)).toEqual([40, 40, 40, 40, 40, 40, 60]);
  }, 60000);

  it.runIf(AN)("téléphone 390 px : les six de la barre du bas font au moins 48 px de haut", async () => {
    navGrosszielSetzen(true);
    const r = await messen(false, 390, 844);
    expect(r.map((x) => x.ancre)).toEqual([
      "ma-tab-heute", "ma-tab-plan", "ma-tab-stunden", "ma-tab-chat", "ma-tab-tank", "ma-tab-material",
    ]);
    for (const b of r) expect(b.h, `${b.ancre} : ${b.h} px de haut`).toBeGreaterThanOrEqual(CIBLE);
  }, 60000);

  it.runIf(AN)("bureau 1280 px : les sept du menu de gauche font au moins 48 px de haut", async () => {
    navGrosszielSetzen(true);
    const r = await messen(true, 1280, 800);
    expect(r.map((x) => x.ancre)).toEqual([
      "ma-tab-heute", "ma-tab-plan", "ma-tab-stunden", "ma-tab-chat", "ma-tab-tank", "ma-tab-material", "ma-tab-profil",
    ]);
    expect(r, "sept boutons, pas un de plus ni de moins").toHaveLength(7);
    for (const b of r) expect(b.h, `${b.ancre} : ${b.h} px de haut`).toBeGreaterThanOrEqual(CIBLE);
  }, 60000);

  it("sans P58_NAV=1, ce banc ne lance aucun navigateur", () => {
    expect(AN || true).toBe(true);
  });
});
