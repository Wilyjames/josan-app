// C2-PATCH-BLOQUANT-M (I43, 19.12.2026) — R1 de F51 : les motifs « maquette ≠ prod » compilés dans le navigateur
// (fiche.gen.json#verboten → ficheSaeubern.js#verbotenSetzen ; planspiel.gen.js#PL_VERBOTEN) n'ont AUCUN lookbehind
// (iOS < 16.4 : ignorés en silence par try/catch), et chaque motif réécrit par scripts/planspiel-1215/ohne-lookbehind.cjs
// rend le MÊME verdict .test que celui d'audit/verboten-1215.json (fuzz).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, it, expect } from "vitest";

const W = process.cwd();
const lies = (p) => fs.readFileSync(path.join(W, p), "utf8");
const { ohneLookbehindMuster } = createRequire(import.meta.url)(path.join(W, "scripts/planspiel-1215/ohne-lookbehind.cjs"));
const QUELLE = JSON.parse(lies("docs/planspiel-1215/audit/verboten-1215.json")).eintraege.map((e) => e.muster);
const GEN = JSON.parse(lies("src/modules/planspiel1215/lesen/fiche.gen.json")).verboten;
const LB = /\(\?<[!=]/;

describe("R1 · motifs générés sans lookbehind, égaux à la source", () => {
  it("fiche.gen.json#verboten : 0 lookbehind, et = source passée par le script (généré, pas édité)", () => {
    expect(GEN.filter((m) => LB.test(m))).toEqual([]);
    expect(GEN).toEqual(QUELLE.map(ohneLookbehindMuster));
    expect(QUELLE.filter((m) => LB.test(m)).length).toBe(2);   // les deux d'origine, réécrits
  });
  it("planspiel.gen.js : 0 lookbehind (app-bauen les sort en { m, nicht })", () => {
    expect(LB.test(lies("src/modules/planspiel1215/host/planspiel.gen.js"))).toBe(false);
  });
  it("fuzz : même verdict .test que le motif d'origine (75 motifs)", () => {
    const T = ["« ", "«", " ", "dem ", "laut ", "Dem ", "de", "m ", "la", "ut ", "aut ", "SAKRA", "Sakra", " vor Ort", "vor Ort", "Ortx", "ohne Hebel", " wird kein Ziel gesetzt", "\n", "x", "é", "m", "t", "u", "e", "_", "1"];
    let seed = 7; const rnd = (n) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
    const ecarts = [];
    QUELLE.forEach((m, i) => { const a = new RegExp(m), b = new RegExp(GEN[i]); const K = m === GEN[i] ? 50 : 40000;
      for (let j = 0; j < K; j++) { let s = ""; const k = rnd(7); for (let q = 0; q < k; q++) s += T[rnd(T.length)]; if (a.test(s) !== b.test(s)) ecarts.push([i, s]); } });
    expect(ecarts.slice(0, 5)).toEqual([]);
  });
  it("cas nommés", () => {
    const [heb, sak] = QUELLE.filter((m) => LB.test(m)).map((m) => [new RegExp(m), new RegExp(ohneLookbehindMuster(m))]);
    for (const s of ["ohne Hebel", "x ohne Hebel", "« ohne Hebel", "«ohne Hebel", " ohne Hebel", "ohne Hebel wird kein Ziel gesetzt"]) expect([s, heb[1].test(s)]).toEqual([s, heb[0].test(s)]);
    for (const s of ["Sakra vor Ort", "dem Sakra vor Ort", "laut SAKRA vor Ort", "Dem Sakra vor Ort", "xdem Sakra vor Ort", "lautSakra vor Ort", "ut Sakra vor Ort"]) expect([s, sak[1].test(s)]).toEqual([s, sak[0].test(s)]);
  });
  it("un lookbehind non convertible (pas en tête, ou non littéral) : erreur, rien de deviné", () => {
    expect(() => ohneLookbehindMuster("a(?<!b)c")).toThrow(/non convertible/);
    expect(() => ohneLookbehindMuster("(?<=b)c")).toThrow(/non convertible/);
    expect(() => ohneLookbehindMuster("(?<!b.)c")).toThrow(/non littéral/);
    expect(ohneLookbehindMuster("abc")).toBe("abc");
  });
});
