// ============================================================
//  08.11.2026 · MA-DESIGN — M1b-1 (A 15:36Z, css1 ic-320.png / ic-8b4b.txt) : dans le menu de l'avatar, la ligne
//  « Diese Seite erklären » portait l'amorce du tutoriel (🎓 + « 0 / 1 ») DANS la tuile de 32 px : 3 lignes, 48 px
//  dans 32, de 320 à 1440 (45 à 1440), et 44 dans 32 à 768 (règle tablette R35, cible ≥ 44).
//  Mesure sur train-ecrans-1 après (320/390/768/1280/1440, clair et sombre) : tuile 32×32 sh32, icône centrée dans la
//  tuile (dx 0, dy 0), « 0 / 1 » sur une ligne au bout de la ligne (26×16), cible = la ligne entière (≥ 57 px).
//  ① le bouton de l'amorce couvre la ligne (position absolue, inset 0), sans hauteur ni largeur minimale à lui ;
//  ② l'icône se pose sur la tuile : marge de ligne (16 px) + (32 − 17) / 2, la tuile et l'icône gardant leurs tailles ;
//  ③ le compte sort de la tuile : absolu au bout de la ligne, sur une ligne, en texte discret ; la ligne lui réserve
//     sa place.
//  Mutants tués : `white-space:nowrap` retiré du compte (③) ; le bouton laissé dans la tuile (`inset:0` retiré, ①).
// ============================================================
import { describe, it, expect } from "vitest";
import { MA_APP_CSS } from "../../../styles/ma-app.js";

const ZEILE = '.maapp [data-anker="ma-kopf-tutorial-anstoss"]';
const regel = (sel) => {
  const i = MA_APP_CSS.indexOf(sel + "{");
  expect(i, sel).toBeGreaterThan(-1);
  return MA_APP_CSS.slice(i + sel.length + 1, MA_APP_CSS.indexOf("}", i));
};

describe("menu de l'avatar · l'amorce du tutoriel ne déborde pas de sa tuile", () => {
  it("① le bouton couvre la ligne, sans minimum à lui", () => {
    const r = regel(ZEILE + " .mx-ri .tut-anstoss");
    expect(r).toMatch(/(^|;)position:absolute(;|$)/);
    expect(r).toMatch(/(^|;)inset:0(;|$)/);
    expect(r).toMatch(/(^|;)min-width:0(;|$)/);
    expect(r).toMatch(/(^|;)min-height:0(;|$)/);
    // la ligne est le bloc conteneur (et pas la tuile)
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-row\{[^}]*position:relative/);
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-row \.mx-ri\{width:32px;height:32px;/);
    expect(MA_APP_CSS).not.toMatch(/\.maapp \.mx-row \.mx-ri\{[^}]*position:/);
  });
  it("② l'icône se pose au centre de la tuile", () => {
    expect(regel(ZEILE + " .mx-ri .tut-anstoss")).toContain("padding:0 0 0 calc(16px + (32px - 17px) / 2)");
    expect(MA_APP_CSS).toMatch(/\.maapp \.mx-row\{[^}]*padding:10px 14px 10px 16px/);
    expect(MA_APP_CSS).toContain(".maapp .mx-row .mx-ri svg{width:17px;height:17px}");
  });
  it("③ le compte « 0 / 1 » sur une ligne, au bout de la ligne, place réservée", () => {
    const r = regel(ZEILE + " .mx-ri .tut-anstoss-stand");
    expect(r).toMatch(/(^|;)position:absolute(;|$)/);
    expect(r).toMatch(/(^|;)white-space:nowrap(;|$)/);
    expect(r).toMatch(/(^|;)right:var\(--sp-3\)(;|$)/);
    expect(r).toMatch(/(^|;)color:var\(--tx-muted\)(;|$)/);
    expect(regel(ZEILE + ":has(.tut-anstoss-stand)")).toBe("padding-right:calc(var(--sp-3) + 4em)");
  });
});
