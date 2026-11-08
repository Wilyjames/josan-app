// 08.11.2026 · LAUF 4 · B1-r5 — team-b1.css SANS px brut, cibles tactiles 44 px, styles en ligne = données seulement.
//  ① aucun « Npx » (hors commentaires, hors 0) dans les règles : tout passe par --sp-*, --mx-*, --mx-fs-*, --mx-team-*, calc() de ces jetons ;
//  ② les 4 styles en ligne qui ne portaient pas une donnée (DispoFaden:41, TeamGesendet:29, TeamFil:85 et :114) sont des classes mx-team-* / hidden ;
//     seuls restent --c: g.farbe / r.farbe et tic(…), qui portent une donnée ;
//  ③ zurueck, bouton du bandeau push et .mx-ib0 du bandeau ont une zone de touche ≥ 44 px (--tap) sans changer leur taille visuelle
//     (::after transparent, position:relative) — la preuve au vrai tap : werkzeug/tap-team.cjs, boucle « zone ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const lies = (f) => readFileSync(join(M, f), "utf8");
const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "");
export const rohePx = (css) => ohneKommentar(css).match(/(?<![\w.-])-?[1-9]\d*(?:\.\d+)?px/g) || [];
describe("Team MA · team-b1.css : jetons, cibles, styles en ligne", () => {
  it("① plus un seul px brut dans les règles", () => { expect(rohePx(lies("team-b1.css"))).toEqual([]); });
  it("② styles en ligne : seulement --c (donnée) et tic()", () => {
    for (const f of ["DispoFaden.jsx", "TeamGesendet.jsx", "TeamFil.jsx", "TeamChats.jsx", "TeamFuerDich.jsx"]) {
      for (const m of lies(f).matchAll(/style=\{([^\n]*)/g)) expect(m[1], f).toMatch(/^\{ "--c": (g\.farbe|r\.farbe|soft \?|)|^tic\(/);
    }
    expect(lies("TeamFil.jsx")).toMatch(/type="file"[^>]*\bhidden\b/);
    expect(lies("TeamFil.jsx")).toMatch(/mx-team-c-info/);
  });
  it("③ zone de touche 44 px sans changer le visuel", () => {
    const c = ohneKommentar(lies("team-b1.css"));
    for (const sel of ["mx-team-zurueck", "mx-team-push .mx-btn", "mx-team-push .mx-ib0"]) {
      expect(c, sel).toMatch(new RegExp(sel.replace(/[.]/g, "\\.") + "::after[,{]"));
    }
    expect(c).toMatch(/::after\{content:"";position:absolute/);
    expect(c).toMatch(/width:max\(100%,var\(--tap\)\);height:max\(100%,var\(--tap\)\)/);
    expect(c).toMatch(/\.mx-team-zurueck,[^{]*\{position:relative\}/);
  });
});
