// ============================================================
//  03.11.2026 · Inhaber : « la barre de navigation doit être fixe et ne peut
//  pas être dépassée … quand on scrolle, elle doit toujours être fixée ».
//  Mesuré au navigateur (1440 → 600 px, défilé à ~1200 px) : la barre bleue
//  `.side` reste collée (sticky, puis fixed sous 1024 px), la barre du haut
//  `.mainbar` aussi, et le contenu du module LN passe DESSOUS.
//  Ce banc garde les deux moitiés de ce constat :
//   ① les feuilles du module LN n'écrivent RIEN qui puisse passer par-dessus
//     les barres ou les décrocher (position fixe/collante, z-index, filtre,
//     transform sur un élément — seule la petite flèche ::after tourne) ;
//   ② la feuille de la maison garde ses deux barres collées.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { css } from "../../../styles.js";

const FEUILLES = ["src/styles/lnModul.js", "src/styles/lnZentrale.js", "src/styles/modulPremium.js", "src/styles/zentraleV2.js", "src/styles/hautDeGamme.js", "src/styles/mitteilungen.js", "src/styles/dispoTeam.js"].map((f) => [f, readFileSync(f, "utf8")]);
const regeln = (t) => [...t.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), decl: m[2] }));

describe("LN · la navigation reste fixe", () => {
  it("① aucune règle LN ne passe par-dessus les barres ni ne les décroche", () => {
    const fautes = [];
    for (const [f, t] of FEUILLES) {
      for (const { sel, decl } of regeln(t)) {
        if (/\.(side|mainbar)\b/.test(sel)) fautes.push(`${f}: ${sel} touche une barre`);
        if (/position:\s*(fixed|sticky)/.test(decl)) fautes.push(`${f}: ${sel} position fixe/collante`);
        if (/z-index/.test(decl)) fautes.push(`${f}: ${sel} z-index`);
        if (/backdrop-filter|(^|;)\s*filter:/.test(decl)) fautes.push(`${f}: ${sel} filtre`);
        if (/(^|;)\s*transform:/.test(decl) && !/::?after|::?before/.test(sel)) fautes.push(`${f}: ${sel} transform`);
      }
    }
    expect(fautes).toEqual([]);
  });
  it("② la barre bleue et la barre du haut restent collées", () => {
    expect(css).toMatch(/\.side\{[^}]*position:sticky/);
    expect(css).toMatch(/\.mainbar\{[^}]*position:sticky/);
  });
});
