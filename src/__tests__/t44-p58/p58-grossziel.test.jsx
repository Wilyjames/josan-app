// ============================================================
//  T44 · P58 (b) — LA GARDE ORDINAIRE de la cible tactile.
//
//  Le banc qui MESURE les 48 px est au navigateur
//  (p58-48px.nav.test.jsx, inerte sans P58_NAV=1). Celui-ci tourne dans
//  TOUTES les passes et tient les trois choses qu'un moteur n'est pas
//  nécessaire pour voir :
//   ① éteinte, le marquage est celui d'aujourd'hui — aucun attribut ;
//   ② allumée, l'attribut est là, sur les DEUX formes ;
//   ③ la hauteur n'est posée QUE derrière l'attribut (jamais en dur), et
//     ni le nombre ni l'ordre des onglets ne changent.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import MaNav from "../../modules/maTabbar/MaNav.jsx";
import { MA_NAV_TABS } from "../../modules/maTabbar/maNavLogik.js";
import { navGrosszielSetzen, NAV_GROSSZIEL_SCHALTER } from "../../modules/maTabbar/navGrossziel.js";

const CSS = readFileSync("src/modules/maTabbar/maquette-tabbar.css", "utf8");
//  La feuille PARLE de « aucun !important » dans son en-tête : on juge le CODE,
//  pas les commentaires — la même leçon que le lot P78.
const CSS_CODE = CSS.replace(/\/\*[\s\S]*?\*\//g, "");
const rendre = (breit) =>
  renderToStaticMarkup(<MaNav tab="heute" setTab={() => {}} name="Test Person" rolle="MA" breit={breit} />);

afterEach(() => navGrosszielSetzen(null));

describe("T44 · P58 (b) — garde ordinaire", () => {
  it("la clé se nomme ma:nav_grossziel", () => {
    expect(NAV_GROSSZIEL_SCHALTER).toBe("ma:nav_grossziel");
  });

  it("① ÉTEINTE : aucun data-grossziel, ni au téléphone ni au bureau", () => {
    navGrosszielSetzen(false);
    expect(rendre(false)).not.toContain("data-grossziel");
    expect(rendre(true)).not.toContain("data-grossziel");
  });

  it("② ALLUMÉE : l'attribut est posé sur la barre du bas ET sur le menu de gauche", () => {
    navGrosszielSetzen(true);
    expect(rendre(false)).toContain('class="mx-tabbar"');
    expect(rendre(false)).toContain("data-grossziel");
    expect(rendre(true)).toContain("data-grossziel");
  });

  it("③ la hauteur ne se pose QUE derrière l'attribut", () => {
    //  Rouge le jour où quelqu'un écrit la hauteur en dur : le lot doit rester
    //  sans effet tant que la clé est éteinte.
    const regles = CSS_CODE.split("\n").filter((l) => l.includes("min-height:48px"));
    expect(regles.length, "les règles existent").toBeGreaterThan(0);
    for (const l of regles) expect(l, l).toContain("[data-grossziel]");
    expect(CSS_CODE).not.toContain("!important");
  });

  it("③bis ni le nombre ni l'ordre des onglets ne changent (décision M3)", () => {
    expect(MA_NAV_TABS.map(([id]) => id)).toEqual(
      ["heute", "plan", "stunden", "chat", "tank", "material"],
    );
    //  Six onglets dans la barre du bas ; le septième bouton du menu de gauche
    //  est le profil, que MaNav rend à part.
    expect((rendre(false).match(/<button/g) || []).length).toBe(6);
    expect((rendre(true).match(/<button/g) || []).length).toBe(7);
  });
});
