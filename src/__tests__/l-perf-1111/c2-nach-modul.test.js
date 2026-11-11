// ============================================================
//  A.l-perf · C2 · 11.11.2026 — L'ATTRIBUTION PAR MODULE, VÉRIFIÉE À LA MAIN.
//
//  C2 (mesuré) : à « utilisable », 35 à 41 % seulement du JS chargé est exécuté.
//  Savoir QUEL module est ce code mort décide de QUI corrige : l'outil rend les
//  caractères non exécutés d'un chunk à leur module source (sourcemap).
//  Ce banc tient la règle de comptage sur un cas minuscule, écrit à la main :
//  la fonction est pure, elle ne lit ni disque ni réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachModul, marken, gedeckt } from "../../../scripts/l-perf/demarrage-mesure.mjs";

describe("C2 · les caractères non exécutés rendus à leur module", () => {
  // Code généré : deux lignes, chacune d'un module différent, coupée en deux segments.
  //            0123456789            0123456789
  const text = "AAAAABBBBB\nCCCCCDDDDD";
  //  segments décodés : [ligne][ [colGen, idxSource, ligneSrc, colSrc], … ]
  const dekodiert = [
    [[0, 0, 0, 0], [5, 1, 0, 0]],   // ligne 0 : col 0–4 → a.js, col 5–9 → b.js
    [[0, 0, 1, 0], [5, 1, 1, 0]],   // ligne 1 : col 0–4 → a.js, col 5–9 → b.js
  ];
  const karte = { sources: ["a.js", "b.js"] };

  it("① chaque tranche va à son module, et le non-exécuté est compté là", () => {
    // exécuté : les 5 premiers caractères de la ligne 0 seulement
    const m = marken([{ ranges: [{ startOffset: 0, endOffset: 5, count: 1 }] }], text.length);
    const r = nachModul(karte, text, m, dekodiert);
    const par = Object.fromEntries(r.map((x) => [x.q, x]));
    expect(par["a.js"].zeichen).toBe(10);   // 5 (ligne 0) + 5 (ligne 1)
    expect(par["a.js"].frei).toBe(5);       // la ligne 1 n'est pas exécutée
    expect(par["b.js"].zeichen).toBe(10);
    expect(par["b.js"].frei).toBe(10);      // rien de b.js n'est exécuté
    expect(r[0].q).toBe("b.js");            // le plus de code mort en premier
  });

  it("② tout exécuté : plus rien de libre ; rien exécuté : tout est libre", () => {
    const tout = marken([{ ranges: [{ startOffset: 0, endOffset: text.length, count: 3 }] }], text.length);
    expect(nachModul(karte, text, tout, dekodiert).every((x) => x.frei === 0)).toBe(true);
    expect(gedeckt([{ ranges: [{ startOffset: 0, endOffset: text.length, count: 3 }] }], text.length)).toBe(text.length);
    const rien = marken([], text.length);
    expect(nachModul(karte, text, rien, dekodiert).reduce((a, x) => a + x.frei, 0)).toBe(20);
  });

  it("③ un bloc intérieur non exécuté dans un bloc exécuté : le plus intérieur décide", () => {
    const m = marken([{ ranges: [{ startOffset: 0, endOffset: 10, count: 1 }, { startOffset: 5, endOffset: 10, count: 0 }] }], text.length);
    const par = Object.fromEntries(nachModul(karte, text, m, dekodiert).map((x) => [x.q, x]));
    expect(par["a.js"].frei).toBe(5);    // ligne 1 seule
    expect(par["b.js"].frei).toBe(10);   // ligne 0 éteinte par le bloc intérieur + ligne 1
  });
});
