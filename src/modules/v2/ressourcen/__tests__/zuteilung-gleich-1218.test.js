// ============================================================
//  V2 · R-C — BANC D'ÉGALITÉ de la copie (AUDIT-16 §16.1 l. 1203 ; ordre COORD 18.12 22:03, lot 1).
//  ressourcen/zuteilung.js COPIE l'algorithme de src/lib/zwilling/paar1215.js (paar1215 tire la paie et supabase par
//  unterkunft/entscheidung.js : la V2 ne peut pas l'importer). Ce banc tient la copie et la source ensemble, comme
//  celui de ausfuehrung/tore.js pour les clés : si l'une change sans l'autre, il devient rouge.
//   · `zuteilen` : même résultat (Map slot → [demandeurs], dans le même ordre) sur des instances tirées au hasard,
//     graine fixe (déterministe), avec capacités > 1, slots inconnus, demandeurs sans slot, chaînes de cession ;
//   · `gruppen(liste, kollidiert)` = `konfliktGruppen(fenster)` de la source, avec la règle `kollidiert` de la source ;
//   · la copie reste PURE (aucun import).
//  La source est chargée SANS son graphe lourd : ses deux imports métier (unterkunft/entscheidung.js, planFreigabe.js)
//  sont remplacés par des bouchons — `zuteilen` et `konfliktGruppen` ne s'en servent pas. Aucun fichier de paie n'est lu.
//  À jouer en UTC ET en Europe/Berlin. Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi } from "vitest";

vi.mock("../../../unterkunft/entscheidung.js", () => ({ aufenthaltDaten: () => { throw new Error("nicht im Banc"); } }));
vi.mock("../../../unterkunft/planFreigabe.js", () => ({
  naechteDesDossiers: () => { throw new Error("nicht im Banc"); }, anreiseVorabendNoetig: () => { throw new Error("nicht im Banc"); },
}));

const Q = await import("../../../../lib/zwilling/paar1215.js");
const V = await import("../zuteilung.js");

/** Générateur déterministe (mulberry32). */
function zufall(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ganz = (r, n) => Math.floor(r() * n);

/** Une instance : slots avec capacités 0..3, demandeurs avec 0..5 slots (parfois un slot inconnu, parfois un doublon). */
function instanz(seed) {
  const r = zufall(seed);
  const nS = 1 + ganz(r, 8), nP = ganz(r, 14);
  const plaetze = new Map(Array.from({ length: nS }, (_, i) => [`s${i}`, ganz(r, 4)]));
  const kandidaten = new Map();
  for (let p = 0; p < nP; p += 1) {
    const l = Array.from({ length: ganz(r, 6) }, () => (r() < 0.08 ? "inconnu" : `s${ganz(r, nS)}`));
    kandidaten.set(`p${p}`, l);
  }
  return { plaetze, kandidaten };
}
const flach = (m) => [...m.entries()].map(([k, v]) => [k, [...v]]);

describe("zuteilung.js = paar1215.js (copie tenue)", () => {
  it("zuteilen : même affectation, même ordre, sur 3000 instances tirées (graine fixe)", () => {
    let nichtLeer = 0, mitTausch = 0;
    for (let seed = 1; seed <= 3000; seed += 1) {
      const { plaetze, kandidaten } = instanz(seed);
      const q = Q.zuteilen(plaetze, kandidaten), v = V.zuteilen(plaetze, kandidaten);
      expect(flach(v), `graine ${seed}`).toEqual(flach(q));
      const n = [...q.values()].reduce((s, l) => s + l.length, 0);
      if (n) nichtLeer += 1;
      // une cession a eu lieu si un demandeur servi n'est pas sur son premier slot connu
      if ([...q.entries()].some(([s, l]) => l.some((p) => (kandidaten.get(p) || []).find((x) => plaetze.has(x)) !== s))) mitTausch += 1;
    }
    expect(nichtLeer).toBeGreaterThan(2000);   // le banc exerce vraiment l'algorithme
    expect(mitTausch).toBeGreaterThan(300);     // … et les chaînes de cession (chemins augmentants)
  });
  it("zuteilen : cas écrits — capacité 2, cession en chaîne, slot inconnu, demandeur sans slot", () => {
    const faelle = [
      [new Map([["a", 1], ["b", 1]]), new Map([["x", ["a", "b"]], ["y", ["a"]]])],          // x cède a à y
      [new Map([["a", 2]]), new Map([["x", ["a"]], ["y", ["a"]], ["z", ["a"]]])],             // capacité 2
      [new Map([["a", 1]]), new Map([["x", ["inconnu", "a"]], ["y", []]])],                    // slot inconnu, vide
      [new Map([["a", 0], ["b", 1]]), new Map([["x", ["a", "b"]]])],                           // capacité 0
    ];
    for (const [p, k] of faelle) expect(flach(V.zuteilen(p, k))).toEqual(flach(Q.zuteilen(p, k)));
    expect(flach(V.zuteilen(...faelle[0]))).toEqual([["a", ["y"]], ["b", ["x"]]]);
  });
  it("gruppen(liste, kollidiert de la source) = konfliktGruppen de la source, sur 500 semaines tirées", () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      const r = zufall(seed * 7919);
      const fenster = Array.from({ length: ganz(r, 9) }, () => { const von = ganz(r, 7 * 24 * 60); return { von, bis: von + 60 + ganz(r, 12 * 60) }; });
      expect(V.gruppen(fenster, Q.kollidiert), `graine ${seed}`).toEqual(Q.konfliktGruppen(fenster));
    }
  });
  it("la copie reste pure : aucun import", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/v2/ressourcen/zuteilung.js"), "utf8");
    expect(src).not.toMatch(/^\s*import\b/m);
    expect(src).not.toMatch(/\bimport\s*\(/);
  });
});
