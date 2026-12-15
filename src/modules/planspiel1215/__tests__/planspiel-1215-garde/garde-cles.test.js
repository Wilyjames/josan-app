// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ② : les clés interdites du contrat ne sont jamais lues ni affichées.
//  Toute source (hors bancs) de src/modules/planspiel1215/** qui nomme une de ces clés, même recollée par « + », échoue.
// ============================================================
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht } from "./_garde.js";
import { regelSchluessel, VERBOTENE_SCHLUESSEL } from "./_regeln.js";

const F = "src/modules/planspiel1215/lesen/signale.js";
describe("H4 ② clés interdites — la règle mord", () => {
  it("les 16 clés du contrat", () => { expect(VERBOTENE_SCHLUESSEL.length).toBe(16); });
  it("chaque clé, écrite ou recollée, est vue ; le fichier fautif est nommé", () => {
    for (const k of VERBOTENE_SCHLUESSEL) {
      const b = regelSchluessel(F, `const x = readFromKarte()["${k}"];`);
      expect(b.length, k).toBe(1);
      expect(bericht(b)).toContain(`${F}:1`);
      const [a, z] = [k.slice(0, 4), k.slice(4)];
      expect(regelSchluessel(F, `const k = "${a}" + "${z}";`).length, `${k} recollée`).toBe(1);
    }
    expect(regelSchluessel(F, 'const k = "concept:planspiel_1215";')).toEqual([]);
  });
  it("un banc qui nomme une clé pour prouver qu'elle n'est pas lue reste permis", () => {
    expect(regelSchluessel("src/modules/planspiel1215/lesen/__tests__/signale.test.js", 'expect(html).not.toContain("notifications:kv");')).toEqual([]);
  });
});

describe("H4 ② clés interdites — tout src/modules/planspiel1215/**", () => {
  it("aucune clé interdite lue ni affichée", () => { expect(bericht(pruefeAlle(regelSchluessel))).toBe(""); });
});
