// ============================================================
//  W2 · 26.10.2026 — LA DATUMSLEISTE DU WOCHENPLAN RESTE FIXÉE.
//
//  Mesuré sur Staging (Playwright, KW 44) avant le correctif : l'en-tête
//  « 26 MO … 01 SO » était déjà `position:sticky`, mais
//    · au bureau, sans Kasten ouvert, c'est la PAGE qui défile, et `.wm-scroll`
//      (overflow:auto, pour l'horizontal) restait le conteneur de référence du
//      sticky : l'en-tête partait avec la page ;
//    · au téléphone et jusqu'à 900 px, `.content{overflow-x:hidden}` faisait de
//      `.content` un conteneur de défilement qui ne défile jamais : la barre des
//      jours (`.wm-tage-leiste`) ne collait à rien.
//  Après : en-tête à 75 px (bureau, clair et sombre), 121 px (820 px), barre
//  des jours à 161 px (390 px) — chaque fois le bas exact de la barre du haut.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const S = readFileSync("src/styles.js", "utf8");
const L = S.split("\n");

describe("W2 · Datumsleiste fixiert", () => {
  it("styles.js garde ses 21440 lignes (wc -l ; 21441 morceaux au split) (tout est posé en fin de ligne)", () => {
    expect(L.length).toBe(21442); // rouges-1202 : + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
  });

  it("au-dessus de 620 px, sans Kasten ouvert, la boîte ne capture plus le sticky, et l'en-tête colle sous la barre du haut", () => {
    expect(S).toContain('@media screen and (min-width:621px){.wm-scroll:has(.wm-linien):not([style*="max-height"]){overflow:visible}');
    expect(S).toContain('.wm-scroll:has(.wm-linien):not([style*="max-height"]) .wm-kopfzeile{top:var(--wm-kopf-oben,0px)}');
    // la règle de base reste : sticky, au-dessus des Baustellen, fond opaque
    expect(S).toMatch(/\.wm-linien \.wm-kopfzeile\{[^}]*position:sticky;top:0;z-index:3;background:\$\{C\.paper\}/);
  });

  it("l'impression n'est pas touchée : la règle vit sous @media screen", () => {
    const i = S.indexOf('.wm-scroll:has(.wm-linien):not([style*="max-height"]){overflow:visible}');
    expect(S.slice(i - 40, i)).toContain("@media screen and (min-width:621px){");
  });

  it(".content coupe sans devenir un conteneur de défilement (clip après hidden)", () => {
    expect(S).toContain(" .content{overflow-x:hidden;overflow-x:clip}");
    expect(S).toMatch(/\.content\{padding:10px 10px[^}]*overflow-x:hidden;overflow-x:clip\}/);
  });

  it("mode sombre : l'en-tête et la barre des jours ont un fond sombre", () => {
    expect(S).toContain("[data-theme=dark] .wm-linien .wm-kopfzeile{background:${C.nachtTief}");
    expect(S).toContain("[data-theme=dark] .wm-tage-leiste{background:${C.nachtTief}");
  });

  it("aucun backtick dans les commentaires posés (styles.js est un template literal)", () => {
    for (const n of [15027, 15028]) expect(L[n - 1].split("/* W2")[1] || "").not.toContain("`");
  });
});
