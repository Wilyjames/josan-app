// 08.11.2026 · LAUF 4 · B2-r (C.rel-k4 : les sous-écrans B2 sur la palette, pas sur la feuille brute).
//  ① 0 feuille team.html (ni import, ni <link>, ni url) et 0 mx-team-host ; ② 0 px brut ; ③ 0 hex ;
//  ④ style en ligne = une donnée seulement (--c / color d'une teinte venue de la vue). Chaque détecteur a son mutant.
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const M = join(dirname(fileURLToPath(import.meta.url)), "..");
const ohneKommentar = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
const quellen = () => readdirSync(M).filter((f) => /\.(jsx?|css)$/.test(f)).map((f) => [f, ohneKommentar(readFileSync(join(M, f), "utf8"))]);
export const ROH_BLATT = /team\.html|mx-team-host/g;
export const ROH_PX = /(?<![\w.-])-?[1-9]\d*(?:\.\d+)?px/g;
export const HEX = /#[0-9a-fA-F]{3,8}\b/g;
export const STIL = /style=\{\{([^}]*)\}\}/g;
export const stilFremd = (s) => [...s.matchAll(STIL)].map((m) => m[1].trim()).filter((e) => !/^("--c"|color): [a-z]\.farbe$/.test(e));
const fund = (re) => quellen().flatMap(([f, s]) => (s.match(re) || []).map((x) => f + " " + x));

describe("sous-écrans B2 : palette pure", () => {
  it("détecteurs + mutants : chacun voit sa faute", () => {
    expect("import './team.html'".match(ROH_BLATT)).toHaveLength(1);
    expect('<div className="mx-team-host">'.match(ROH_BLATT)).toHaveLength(1);
    expect("a{width:15px}".match(ROH_PX)).toEqual(["15px"]);
    expect("a{color:#a854b5}".match(HEX)).toEqual(["#a854b5"]);
    expect(stilFremd('<i style={{ color: "red" }}/>')).toEqual(['color: "red"']);
    expect(stilFremd('<i style={{ "--c": "var(--lila)" }}/>')).toHaveLength(1);
    expect(stilFremd('<i style={{ "--c": k.farbe }}/>')).toEqual([]);
  });
  it("① 0 feuille team.html, 0 mx-team-host", () => { expect(fund(ROH_BLATT)).toEqual([]); });
  it("② 0 px brut", () => { expect(fund(ROH_PX)).toEqual([]); });
  it("③ 0 hex", () => { expect(fund(HEX)).toEqual([]); });
  it("④ styles en ligne : données seulement", () => { expect(quellen().flatMap(([f, s]) => stilFremd(s).map((e) => f + " " + e))).toEqual([]); });
});
