// 08.11.2026 · LAUF 4 · B1-r3 — (d) le montage des sous-écrans de B2 (MaTeamUnterSchirm).
//  ① groupe / Unterweisung → « gruppe » (id = gruppeId), Sakra → « sakra », Brett → « brett », le reste → null ;
//  ② viewAs / Nur-Ansicht : le sous-écran GROUPE ne s'ouvre pas (gesperrt), avec ou sans B2 ; Sakra/Brett s'ouvrent ;
//  ③ B1-r4 : maTeamB2/ ACCEPTÉ (eb4c056640) → import STATIQUE, b2 toujours vrai ; plus de glob ; la ligne de B2 telle quelle.
//  Contre-preuve : ①②③ ROUGE sur 570b53b957 (teamUnterSchirm.js absent ; en viewAs, le groupe s'ouvrait sur TeamGruppen).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { unterSchirmArt, unterSchirmZiel } from "../teamUnterSchirm.js";

const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const G = { art: "gruppe", gruppeId: "g7" }, U = { art: "unterweisung", gruppeId: "u1" }, S = { art: "sakra" }, B = { art: "brett" };

describe("Team MA · sous-écrans de B2", () => {
  it("① l'art et l'id", () => {
    expect([G, U, S, B, { art: "abt" }, { art: "bau" }, null].map(unterSchirmArt)).toEqual(["gruppe", "gruppe", "sakra", "brett", null, null, null]);
    expect(unterSchirmZiel(G, { b2: true })).toEqual({ unter: { art: "gruppe", id: "g7" } });
    expect(unterSchirmZiel(U, { b2: true })).toEqual({ unter: { art: "gruppe", id: "u1" } });
    expect(unterSchirmZiel(B, { b2: true })).toEqual({ unter: { art: "brett", id: null } });
  });
  it("② viewAs : le groupe ne s'ouvre pas", () => {
    for (const b2 of [true, false]) {
      expect(unterSchirmZiel(G, { nurLesen: true, b2 })).toEqual({ gesperrt: true });
      expect(unterSchirmZiel(U, { nurLesen: true, b2 })).toEqual({ gesperrt: true });
    }
    expect(unterSchirmZiel(S, { nurLesen: true, b2: true })).toEqual({ unter: { art: "sakra", id: null } });
  });
  it("③ B2 accepté : import statique, b2 toujours vrai, plus de glob", () => {
    const c = readFileSync(join(M, "TeamMaB1.jsx"), "utf8");
    expect(c).toMatch(/^import MaTeamUnterSchirm from "\.\.\/maTeamB2\/MaTeamUnterSchirm\.jsx";$/m);
    expect(c).not.toMatch(/import\.meta\.glob/);
    expect(c).toMatch(/unterSchirmZiel\(z, \{ nurLesen, b2: true \}\)/);
    expect(c).toMatch(/<MaTeamUnterSchirm art=\{unter\.art\} id=\{unter\.id\} me=\{me\} istSakra=\{istSakra\(data, name\)\}/);
    expect(c).toMatch(/nurLesen=\{nurLesen\} onZurueck=\{zurueck\}/);
    expect(c).toMatch(/if \(u && u\.gesperrt\)/);
  });
});
