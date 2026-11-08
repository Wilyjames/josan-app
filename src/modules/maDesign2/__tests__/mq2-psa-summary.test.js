// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-css 9nzm ②) — Plan, rangée « PSA & Sicherheit » (summary du détail, 20–23 px) : cible
//  --mx-ziel (44 px) par la zone invisible centrée de M20 (::after, au moins --mx-ziel, toute la largeur) ; le dessin
//  ne bouge pas (une vraie hauteur de 44 poussait le panneau du bureau : dk-plan 4,23 → 5,02 %, au-delà du seuil) ;
//  aucune hauteur fixe, le titre se replie, rien n'est rogné (leçon ti4p).
//  Sonde ma-plan-psa-summary.mjs (320/360/390 feuille, 1024/1280/1440 panneau) : 0 rouge ; mutant (zone ôtée) rouge.
//  Mutants de source : zone ramenée à 100 %, hauteur fixe posée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { MQ2_CSS } from "../stil.js";

const PLAN = readFileSync(new URL("../plan/Plan.jsx", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const ZONE = '.maapp details.mx-q-stretch > summary::after{content:"";position:absolute;left:0;right:0;top:50%;height:max(100%,var(--mx-ziel));transform:translateY(-50%)}';
const gruen = (css) => css.includes(ZONE) && css.includes(".maapp details.mx-q-stretch > summary{position:relative}")
  && !/details\.mx-q-stretch > summary\{[^}]*\bheight:\s*\d/.test(css);

describe("MA-DESIGN-2b · rangée « PSA & Sicherheit » : cible 44 sans rognage (9nzm ②)", () => {
  it("la zone --mx-ziel sur la rangée du Plan, sans hauteur fixe", () => {
    expect(PLAN).toMatch(/<details className="mx-sd-sec acc mx-q-stretch">\s*<summary><h4>\{WERKZEUG\}\{tt\("PSA & Sicherheit"\)\}/);
    expect(gruen(MQ2_CSS)).toBe(true);
  });
  it("sonde : 0 rouge à 6 tailles ; mutant (zone ôtée) rouge à chacune", () => {
    const j = json("ma-plan-psa-summary.json"); const m = json("ma-plan-psa-summary-mutant.json");
    expect(Object.keys(j.tailles)).toEqual(["320x568", "360x740", "390x844", "1024x768", "1280x800", "1440x900"]);
    expect(j.rot).toBe(0);
    expect(m.mutant).toBe(true);
    for (const v of Object.values(m.tailles)) expect(v.some((x) => x.art === "daneben")).toBe(true);
  });
  it("mutants de source : zone à 100 %, hauteur fixe → rouge", () => {
    expect(gruen(MQ2_CSS.replace(ZONE, ZONE.replace("height:max(100%,var(--mx-ziel))", "height:100%")))).toBe(false);
    expect(gruen(MQ2_CSS.replace(".maapp details.mx-q-stretch > summary{position:relative}", ".maapp details.mx-q-stretch > summary{position:relative;height:23px}"))).toBe(false);
  });
});
