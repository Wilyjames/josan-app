// ============================================================
//  08.11.2026 · MA-DESIGN (M22) — marges et rayons de Heute (stil.js) et de la barre (maquette-tabbar.css)
//  en jetons --sp-* / --r-* ; plus de px brut dans margin / padding / gap / inset / border-radius.
//  Restent, dits : le trait 1px (bordures, padding:1px, gap:1px), le rayon 3px (sous --r-s 10, pas de jeton),
//  la largeur du côté 232px (= .mx-side de la coque), la hauteur --mx-tabbar-h et les @media.
//  (mutant tué : un « margin:12px » remis dans stil.js → rouge.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const PROPS = /(?:^|[;{\s"'`])((?:margin|padding|gap|row-gap|column-gap|inset|border-radius)(?:-[a-z]+)*)\s*:\s*([^;}"'`]*)/g;
export function rohePx(css) {
  const aus = [];
  for (const [, prop, wert] of css.matchAll(PROPS)) {
    const roh = wert.replace(/env\([^)]*\)/g, "").match(/(?<![\w-])\d+(?:\.\d+)?px/g) || [];
    for (const px of roh) {
      if (px === "1px" || px === "0px") continue;                       // le trait
      if (prop === "border-radius" && px === "3px") continue;           // sous --r-s, pas de jeton
      if (prop === "padding-left" && px === "232px") continue;          // largeur de .mx-side
      aus.push(`${prop}:${px}`);
    }
  }
  return aus;
}

describe("M22 · marges et rayons en jetons", () => {
  it("stil.js (Heute) : aucun px brut hors trait", () => {
    expect(rohePx(lire("../stil.js"))).toEqual([]);
  });
  it("maquette-tabbar.css : aucun px brut hors trait et largeur du côté", () => {
    expect(rohePx(lire("../../maTabbar/maquette-tabbar.css"))).toEqual([]);
  });
  it("mutant : un margin:12px remis → vu", () => {
    expect(rohePx(lire("../stil.js") + ".x{margin:12px}")).toEqual(["margin:12px"]);
    expect(rohePx(".y{border-radius:14px;padding:8px var(--sp-2)}")).toEqual(["border-radius:14px", "padding:8px"]);
  });
});
