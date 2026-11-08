// ============================================================
//  08.11 · MA-DESIGN-2b (A, S1 résidu) — state:ln semé AVANT la première lecture (DEV, monde palette).
//  seedPalette.zvorab.js passe le DERNIER (reihenfolge 99) sur le monde assemblé, pendant demoData() (synchrone) :
//  il lance sSet(state:ln) — sSet range la valeur dans MEM avant son premier await, et en démo sGet lit MEM.
//   ① l'écriture part SYNCHRONEMENT (avant tout await), avec le ln du monde assemblé ; rien hors palette ;
//   ② ordre : après tous les autres fragments ; pas d'import de l'assembleur (cycle d'attente de haut de module) ;
//   ③ sonde ma-heute-ln-erstlesung.mjs (app ouverte sur le Plan, passage immédiat sur Heute, 06:40 et 10:00) : la
//     rangée « Leistungsnachweis offen » est dans le PREMIER compte affiché ; mutant (fragment vide) : elle arrive
//     après (« 9 offen » → « 10 offen [LN] »), rouge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import vorab, { reihenfolge, VORAB } from "../seedPalette.zvorab.js";
import { LN_KEY } from "../../ln/repository.js";
import { paletteWelt } from "../../ma-design/seedPalette.js";

const SRC = readFileSync(new URL("../seedPalette.zvorab.js", import.meta.url), "utf8");
const json = (f) => JSON.parse(readFileSync(new URL(`../../../../scripts/css-mobil/${f}`, import.meta.url), "utf8"));
const FR = import.meta.glob("../../**/seedPalette.*.js", { eager: true });

describe("MA-DESIGN-2b · state:ln semé avant la première lecture (palette)", () => {
  it("① l'écriture part synchronement, avec le ln du monde assemblé ; rien hors palette", () => {
    const fr = Object.fromEntries(Object.entries(FR).filter(([p]) => !/zvorab/.test(p)).map(([p, m]) => ["../" + p.slice(6), m]));
    const welt = paletteWelt({ stammdaten: {} }, fr);
    expect(Object.keys(welt.demoStates.ln || {}).length).toBeGreaterThan(0);
    const log = []; const schreib = (k, v) => { log.push([k, v]); return new Promise(() => {}); };   // ne se résout jamais : seul le départ compte
    expect(vorab(welt, null, { aktiv: true, schreib })).toEqual([LN_KEY]);
    expect(log).toEqual([[LN_KEY, welt.demoStates.ln]]);                         // posé AVANT le retour, sans attendre
    const nichts = []; expect(vorab(welt, null, { aktiv: false, schreib: (...a) => nichts.push(a) })).toEqual([]);
    expect(nichts).toEqual([]);
    expect(VORAB).toEqual({ ln: LN_KEY });
  });
  it("② le dernier des fragments ; aucun import de l'assembleur", () => {
    const autres = Object.entries(FR).filter(([p]) => !/zvorab/.test(p)).map(([, m]) => m.reihenfolge || 50);
    expect(Math.max(...autres)).toBeLessThan(reihenfolge);
    expect(SRC).not.toMatch(/from "\.\.\/ma-design\/seedPalette\.js"/);
  });
  it("③ sonde : LN dès le premier compte ; mutant (fragment vide) rouge", () => {
    const j = json("ma-heute-ln-erstlesung.json"); const m = json("ma-heute-ln-erstlesung-mutant.json");
    expect(j.rot).toBe(0);
    for (const f of Object.values(j.faelle)) expect(f.werte[0]).toMatch(/\[LN\]$/);
    expect(m.mutant).toBe(true); expect(m.rot).toBeGreaterThan(0);
    for (const f of Object.values(m.faelle)) expect(f.werte[0]).not.toMatch(/\[LN\]$/);
  });
  it("mutant de source : l'écriture différée (après un await) → le départ synchrone tombe", () => {
    const welt = { demoStates: { ln: { a: 1 } } };
    const spaet = async (w, schreib) => { await null; schreib(LN_KEY, w.demoStates.ln); };
    const log = []; spaet(welt, (...a) => log.push(a));
    expect(log).toEqual([]);                                                       // rien n'est posé au retour
  });
});
