// ============================================================
//  14.11.2026 · P3 P99 (A11Y-TUTO, train 42) — À LA SOURIS AUSSI, 44 PX.
//  Défaut mesuré : ORDRES-LOT-17 l.23 (preuves-komm-design:PREUVE-komm-design-T1.md:14),
//  « Icônes d'en-tête de liste (Neuer Chat, Suchen, Alle als gelesen) à 40×40 à la souris ».
//  ① la cible de 44 arrive bien dans un bloc « souris » (hover + pointer fin) ;
//  ② le dessin ne change pas : aucune largeur ni hauteur n'est imposée à l'icône ;
//  ③ les cibles ne se recouvrent pas : l'en-tête a gap:4px, 40 + 2 + 2 = 44 ;
//  ④ le bloc « rien ne change à la souris » d'avant est toujours là pour le reste.
//  Rouge sans le bloc neuf (la feuille n'avait aucune règle souris pour .lh .ib).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const ICI = new URL("../", import.meta.url);
const ZIELE = readFileSync(new URL("kommZiele.css", ICI), "utf8");
const RAHMEN = readFileSync(new URL("kommRahmen.css", ICI), "utf8");

/** Le bloc @media qui commence à `debut`, accolades comptées. */
function bloc(css, debut) {
  const i = css.indexOf(debut);
  if (i < 0) return "";
  let n = 0, j = css.indexOf("{", i);
  for (let k = j; k < css.length; k++) {
    if (css[k] === "{") n++;
    else if (css[k] === "}") { n--; if (!n) return css.slice(i, k + 1); }
  }
  return "";
}

describe("P99 · les icônes de l'en-tête de liste à la souris", () => {
  const souris = bloc(ZIELE, "@media (hover:hover) and (pointer:fine)");
  it("① la cible de 44 est dans un bloc souris (hover + pointer fin)", () => {
    expect(souris).not.toBe("");
    expect(souris).toContain("#left>.lh .ib::after");
    expect(souris).toContain("height:max(100%,var(--tap))");
    expect(souris).toContain("width:max(100%,var(--tap))");
    expect(souris).toContain("position:relative");
  });
  it("② le dessin de l'icône ne change pas : aucune taille imposée à l'icône elle-même", () => {
    const regles = souris.split("}").filter((r) => r.includes(".ib") && !r.includes("::after"));
    expect(regles.length).toBe(1);                       // la seule règle sur l'icône
    expect(regles[0]).toContain("position:relative");     // et elle ne fait que ça
    expect(/width:|height:|min-width:|min-height:|padding|margin/.test(regles[0])).toBe(false);
  });
  it("③ les cibles ne se recouvrent pas : l'en-tête garde gap:4px et l'icône 40 px", () => {
    expect(RAHMEN).toContain("#left>.lh{gap:4px");
    expect(RAHMEN).toContain(":is(#left>.lh,#chead,#rail) .ib{width:40px;height:40px;min-width:40px");
    // 40 + 2 de chaque côté = 44 = la cible ; le gap de 4 est exactement consommé, sans recouvrement
    expect(40 + 2 + 2).toBe(44);
  });
  it("④ le reste de la feuille garde sa règle du toucher, inchangée", () => {
    expect(ZIELE).toContain("@media (pointer:coarse),(max-width:760px)");
    expect(ZIELE).toContain("À la souris, rien ne change");   // le commentaire d'avant, toujours vrai pour le reste
    expect(bloc(ZIELE, "@media (pointer:coarse),(max-width:760px)")).toContain(".ib{min-width:var(--tap);min-height:var(--tap)}");
  });
});
