// ============================================================
//  08.11.2026 · MA-DESIGN — C.rel-cets M-2 / M-3.
//  M-2 : l'ancre « ma-tab-profil » (profil du menu de gauche, bureau) existe dans la navigation de la coque.
//  M-3 : la passe de contrôle f34eb tient — mutants tués : ① bascule 2 colonnes ramenée à 1024 ; ② liseré or du jour
//        « heute » en sombre retiré ; ③ pistes de la semaine sans minmax(0,…) ; ④ barre du bas sur --mx-auf-nacht.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import MaNav from "../../maTabbar/MaNav.jsx";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const regel = (sel) => { const i = MA_APP_CSS.indexOf("\n" + sel + "{") + 1; return i < 1 ? "" : MA_APP_CSS.slice(i, MA_APP_CSS.indexOf("}", i) + 1); };

describe("MA-DESIGN · coque, passe f34eb et ancre profil", () => {
  it("M-2 · le menu de gauche porte l'ancre ma-tab-profil (et la barre du bas ses six onglets)", () => {
    const breit = renderToStaticMarkup(<MaNav tab="heute" setTab={() => {}} name="MA-13" breit />);
    expect(breit).toContain('data-anker="ma-tab-profil"');
    const schmal = renderToStaticMarkup(<MaNav tab="heute" setTab={() => {}} name="MA-13" breit={false} />);
    expect((schmal.match(/data-anker="ma-tab-/g) || []).length).toBe(6);
  });
  it("M-3 ① deux colonnes dès 1200 px seulement ; une colonne de 1024 à 1199", () => {
    const src = readFileSync(new URL("../MaHeute.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const q = "\(min-width:1200px\)";/);
    expect(MA_APP_CSS).toMatch(/@media \(min-width:1024px\) and \(max-width:1199px\)\{\.maapp \.mx-page\{grid-template-columns:minmax\(0,1fr\)/);
  });
  it("M-3 ② en sombre, le jour « heute » de la semaine a son liseré or", () => {
    expect(MA_APP_CSS).toContain('[data-theme="dark"] .maapp .mx-day.today{box-shadow:inset 0 0 0 1.5px var(--mx-gold)}');
  });
  it("M-3 ③ les sept jours ne débordent jamais (minmax(0,1fr))", () => {
    expect(MA_APP_CSS).toContain(".maapp .mx-week,.maapp .mx-vgrid{grid-template-columns:repeat(7,minmax(0,1fr))}");
  });
  it("M-3 ④ barre du bas et message système suivent le thème (--flaeche, pas le blanc fixe)", () => {
    expect(regel(".maapp .mx-tabbar")).toContain("background:color-mix(in srgb,var(--flaeche) 92%,transparent)");
    expect(regel(".maapp .mx-tabbar")).not.toContain("--mx-auf-nacht");
    expect(regel(".maapp .mx-sysm")).toContain("var(--flaeche) 75%");
  });
  it("fin de page · sous la mx-tabbar, le contenu mx-page finit un jeton (--sp-6, 32 px ; image 34) au-dessus de la barre ; rien sans elle", () => {
    expect(regel(".maapp:has(> .mx-tabbar) .macontent.macontent:has(.mx-page)")).toBe(".maapp:has(> .mx-tabbar) .macontent.macontent:has(.mx-page){padding-bottom:var(--sp-6)}");
    expect(MA_APP_CSS).not.toMatch(/\n\.maapp \.macontent\.macontent:has\(\.mx-page\)\{[^}]*padding-bottom/);
  });
  it("Urlaub · .mx-ur reste sur une ligne (nowrap), passe à la ligne sous 360 px seulement", () => {
    expect(MA_APP_CSS).toContain("\n.maapp .mx-ur{flex-wrap:nowrap}\n");
    expect(MA_APP_CSS).not.toContain(".maapp .mx-ur{flex-wrap:wrap}\n");
    expect(MA_APP_CSS).toContain("@media (max-width:359px){.maapp .mx-ur{flex-wrap:wrap}}");
  });
});
