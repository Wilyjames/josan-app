// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-css 9nzm ①, JETON CSS A 12:58Z : coque src/styles/ma-app.js L141-144, sur place, sans
//  ligne ajoutée ; MaHeute.jsx intouché) — Heute, « Diese Woche » : la cellule entière est la cible (≥ --mx-ziel).
//   · gap 0 ; la pastille garde sa taille (bord transparent : un demi-écart, ou au téléphone de quoi garder la
//     pastille d'avant, (100vw − 2·--sp-7)/7) ; là où 7 cellules tiennent, dessin et positions identiques ;
//   · ≤ 359 px, la rangée prend 7 × --mx-ziel en débordant de la marge de la carte ; aucun défilement de page ;
//   · jetons seuls (--sp, --mx-ziel) dans ce qui a changé.
//  Sonde ma-heute-woche-tage.mjs (320/360/390/430) : avant 21 rouges, après 0 ; mutant gap:6px rouge.
//  Mutants de source : écart remis, cellule sans --mx-ziel, bord ôté.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");
const L = SRC.split("\n");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const WEEK = ".maapp .mx-week{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:0;";
const regel = (z141, z142) => z141.startsWith(WEEK) && /--mxw-e:max\(var\(--mxw-h\), calc\(\(7 \* var\(--mx-ziel\) \+ 2 \* var\(--mxw-r\) - 100%\) \/ 2\)\)/.test(z141)
  && /margin-inline:min\(/.test(z141)
  && z142.startsWith(".maapp .mx-day{min-width:var(--mx-ziel);min-height:var(--mx-ziel);border:solid transparent;border-width:0 max(var(--mxw-h), calc((var(--mx-ziel) - (100vw - 2 * var(--sp-7)) / 7) / 2));background-clip:padding-box;");

describe("MA-DESIGN-2b · Heute, jours de la semaine : cellule entière ≥ 44 (9nzm ①)", () => {
  it("les 4 lignes du jeton, sur place, en jetons", () => {
    expect(regel(L[140], L[141])).toBe(true);
    expect(L[142]).toMatch(/^\.maapp \.mx-day b\{/); expect(L[143]).toMatch(/^\.maapp \.mx-day i\{/);
    // ce qui a été ajouté ne porte aucune taille brute (le reste de la ligne est celui de la coque)
    const neu = L[140].replace(/\} \/\*[\s\S]*$/, "") + L[141].slice(0, L[141].indexOf("display:flex"));
    expect(neu).not.toMatch(/\d+px/);
  });
  it("sonde : avant 21 rouges, après 0 à 320/360/390/430, pastilles d'avant ; mutant gap:6px rouge", () => {
    const v = json("ma-heute-woche-tage-vorher.json"); const n = json("ma-heute-woche-tage.json"); const m = json("ma-heute-woche-tage-mutant.json");
    expect(v.rot).toBe(21);
    expect(n.rot).toBe(0); expect(Object.keys(n.tailles)).toEqual(["320x568", "360x740", "390x844", "430x932"]);
    for (const [k, t] of Object.entries(n.tailles)) {
      expect(Math.min(...t.zellen), k).toBeGreaterThanOrEqual(43.5);
      expect(Math.abs(t.pillen[0] - v.tailles[k].pillen[0]), k).toBeLessThan(0.6);   // la pastille ne change pas
    }
    expect(m.mutant).toBe(true); expect(m.rot).toBeGreaterThan(0);
  });
  it("mutants de source → rouge", () => {
    expect(regel(L[140].replace("gap:0;", "gap:6px;"), L[141])).toBe(false);
    expect(regel(L[140], L[141].replace("min-width:var(--mx-ziel);", ""))).toBe(false);
    expect(regel(L[140], L[141].replace("border:solid transparent;", ""))).toBe(false);
  });
});
