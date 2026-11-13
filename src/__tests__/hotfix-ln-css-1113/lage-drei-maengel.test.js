// ============================================================
//  HOTFIX 13.11 · LN-CSS, AJOUT de M4 — trois défauts de la Lage vus par nav37 (@ac4659d5b8) :
//  ① le bouton J fixe (56 px, 16 px du bord) couvrait la colonne de droite et la fin de page ;
//  ② « Heute im Einsatz » étirée à la hauteur de « Jetzt erledigen » ;
//  ③ ≤ 759 px : lignes de « Heute zuerst » à 20 px, en-tête et bilan du soir à 16 px
//     (la règle du téléphone était posée AVANT la règle de base et perdait).
//  On lit la feuille dans l'ORDRE où le navigateur l'applique : la dernière règle gagne.
// ============================================================
import { describe, it, expect } from "vitest";
import { REFONTE_ASSISTENZ_CSS as CSS } from "../../styles/refonte/assistenz.js";

const LAGE = ".shell .sx.start-seite";
// toutes les règles « sel{decl} » avec leur position et la media qui les entoure (une seule profondeur)
function regeln(css) {
  const out = []; let media = ""; let i = 0;
  const re = /(@media[^{]*)\{|([^{}]+)\{([^{}]*)\}|\}/g; let m;
  while ((m = re.exec(css))) {
    if (m[1]) media = m[1].trim();
    else if (m[2]) out.push({ sel: m[2].trim().split("\n").pop().trim(), decl: m[3], media, pos: i++ });
    else media = "";
  }
  return out;
}
const R = regeln(CSS);
const gewinner = (sel, prop, inMedia) => R.filter((r) => r.sel === sel && new RegExp("(^|;)" + prop + ":").test(r.decl) && inMedia(r.media)).sort((a, b) => b.pos - a.pos)[0];
const telefon = (m) => !m || /max-width:\s*759px/.test(m);
const bureau = (m) => !m || /min-width:\s*(431|760)px/.test(m);

describe("hotfix 13.11 — la Lage", () => {
  it("③ au téléphone, la ligne de « Heute zuerst » a le même bord que l'en-tête et le bilan (16 px)", () => {
    const g = gewinner(`${LAGE} .sx-tun-zeile`, "padding", telefon);
    expect(g && g.media, "la dernière règle de padding des lignes, à 390, est celle du téléphone").toMatch(/max-width:759px/);
    expect(g.decl).toMatch(/padding:12px 16px/);
    const abend = gewinner(`${LAGE} [data-anker="lage.abend"] .sx-zeile-li`, "padding", telefon);
    expect(abend.decl).toMatch(/padding:10px 16px/);
  });
  it("② chaque carte de la grille garde sa hauteur (pas d'étirement)", () => {
    expect(R.some((r) => r.sel === `${LAGE} .sx-raster>*` && /align-self:start/.test(r.decl) && !r.media)).toBe(true);
  });
  it("① au-delà de 430 px, la Lage réserve à droite et en bas la place du bouton J (56 px + marge)", () => {
    const g = gewinner(LAGE, "padding-right", bureau);
    expect(g && g.media).toMatch(/min-width:431px/);
    expect(g.decl).toMatch(/padding-right:calc\(56px \+ var\(--sp-2\)\)/);
    expect(g.decl).toMatch(/padding-bottom:calc\(56px \+ var\(--sp-4\) \+ var\(--sp-2\)\)/);
  });
  it("jetons seulement, aucun !important", () => {
    const neu = CSS.slice(CSS.indexOf("HOTFIX 13.11.2026 (propriétaire, contrôle visuel nav37"));
    expect(neu.length).toBeGreaterThan(100);
    expect(neu).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important/);
  });
});
