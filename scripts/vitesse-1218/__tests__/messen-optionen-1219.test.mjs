// ============================================================
//  A5 (compte 3, 19.12.2026) — banc de l'outil de mesure scripts/vitesse-1218/messen.mjs après le rebase de
//  reprise/vitesse4-1218 (0bf5ad77a2) sur l'essai. Outil seul (aucun code d'app). Lecture de messen.mjs seulement.
//   ① les options de VITESSE 4 citées par docs/plan-1217/vitesse/MESURE-VITESSE4.md sont dans l'outil :
//      --supa-gzip, --dok-koepfe, --frueh, les étapes « hover:<geste> », « pause:<ms> », « clic@sélecteur » ;
//   ② le travail START-RPC de l'essai est gardé (tRuheWand, journal des RPC) ;
//   ③ PAIE : la recherche d'un hôte réel dans dist/assets écarte un morceau de paie PAR LE NOM avant toute lecture ;
//      contre-épreuve : sans ce filtre, la règle du banc le voit.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";

const QUELLE = fs.readFileSync("scripts/vitesse-1218/messen.mjs", "utf8");
const MESURE = fs.readFileSync("docs/plan-1217/vitesse/MESURE-VITESSE4.md", "utf8");
const gardeDist = (t) => /readdirSync\(path\.join\(DIST, "assets"\)\)\.filter\(\(f\) => f\.endsWith\("\.js"\) && !\/lohn\/i\.test\(f\)\)/.test(t);

describe("A5 · messen.mjs (VITESSE 4 rebasé)", () => {
  it("① options de VITESSE 4 présentes, et citées par la mesure", () => {
    for (const o of ["supa-gzip", "dok-koepfe", "frueh", "hover", "pause"]) expect(QUELLE, o).toContain(o);
    expect(MESURE).toMatch(/--supa-gzip/);
    expect(MESURE).toMatch(/--dok-koepfe/);
  });
  it("② START-RPC de l'essai gardé", () => {
    expect(QUELLE).toMatch(/tRuheWand/);
    expect(QUELLE).toMatch(/rpc\\\//);
  });
  it("③ paie : morceau lohn écarté par le nom avant lecture ; contre-épreuve", () => {
    expect(gardeDist(QUELLE)).toBe(true);
    const ohne = QUELLE.replace(' && !/lohn/i.test(f)', "");
    expect(ohne).not.toBe(QUELLE);
    expect(gardeDist(ohne)).toBe(false);
  });
});
