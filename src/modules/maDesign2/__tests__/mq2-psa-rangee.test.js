// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-k4 ti4p) — Plan, panneau du jour, rangée « Problem … melden / Kann nicht —
//  Einsatzleitung informieren / Notfall » : le texte se replie DANS le bouton, rien ne déborde ni n'est rogné.
//   ① Plan.jsx pose `.mx-sd-links.mx-q-links` ; stil.js lève la hauteur fixe de la coque (height:auto), garde la
//     cible en jetons (min-height = --sp-6 + --sp-2 = 40) et laisse le texte se replier ;
//   ② la sonde navigateur (scripts/css-mobil/ma-plan-psa-knoepfe.mjs, 1024/1280/1440) : 0 rouge, et son mutant
//     (height:40px, la coque d'avant) rouge à chaque taille — relevés commités ;
//   ③ mutant de source : sans `height:auto`, le banc ① tombe.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const regel = (css) => (css.match(/\.maapp \.mx-sd-links\.mx-q-links button\{([^}]*)\}/) || [])[1] || "";
const geprueft = (css) => {
  const r = regel(css);
  return /height:auto/.test(r) && /min-height:calc\(var\(--sp-6\) \+ var\(--sp-2\)\)/.test(r) && !/white-space:nowrap/.test(r) && !/(^|;)height:\d/.test(r);
};

describe("MA-DESIGN-2b · rangée PSA du panneau (ti4p)", () => {
  it("① la classe est posée et la règle replie le texte dans le bouton", () => {
    expect(PLAN).toContain('<div className="mx-sd-links mx-q-links">');
    expect(geprueft(MQ2_CSS)).toBe(true);
  });
  it("② sonde navigateur : 0 rouge à 1024/1280/1440 ; le mutant (hauteur fixe) rouge partout", () => {
    const ok = json("ma-plan-psa-knoepfe.json"); const mu = json("ma-plan-psa-knoepfe-mutant.json");
    expect(Object.keys(ok.tailles)).toEqual(["1024x768", "1280x800", "1440x900"]);
    expect(ok.rot).toBe(0);
    for (const v of Object.values(mu.tailles)) expect(v.length).toBeGreaterThan(0);
    expect(mu.mutant).toBe(true);
  });
  it("③ mutant de source : la hauteur fixe revient → le banc tombe", () => {
    const m = MQ2_CSS.replace(/(\.maapp \.mx-sd-links\.mx-q-links button\{)height:auto/, "$1height:40px");
    expect(m).not.toBe(MQ2_CSS);
    expect(geprueft(m)).toBe(false);
  });
});
