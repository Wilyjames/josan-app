// ============================================================
//  REPRISE 15.12.2026 — H4 GARDE ②, RÉDUITE le 21.12.2026 (RETRAIT DES GARDES, ordre du Chef) : seules restent les
//  clés qui SUPPRIMENT des données réelles (tagesbericht:aufbewahrung_loeschen, netz:testmodus_1201). Aucune source
//  (hors bancs) de src/modules/planspiel1215/** ne les nomme, même recollées par « + ».
// ============================================================
import { describe, it, expect } from "vitest";
import { pruefeAlle, bericht } from "./_garde.js";
import { regelSchluessel, VERBOTENE_SCHLUESSEL } from "./_regeln.js";

const F = "src/modules/planspiel1215/lesen/signale.js";
describe("H4 ② clés qui suppriment des données réelles — la règle mord", () => {
  it("les deux clés", () => { expect(VERBOTENE_SCHLUESSEL).toEqual(["tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201"]); });
  it("chaque clé, écrite ou recollée, est vue ; le fichier fautif est nommé ; une autre clé passe", () => {
    for (const k of VERBOTENE_SCHLUESSEL) {
      const b = regelSchluessel(F, `const x = readFromKarte()["${k}"];`);
      expect(b.length, k).toBe(1);
      expect(bericht(b)).toContain(`${F}:1`);
      const [a, z] = [k.slice(0, 4), k.slice(4)];
      expect(regelSchluessel(F, `const k = "${a}" + "${z}";`).length, `${k} recollée`).toBe(1);
    }
    expect(regelSchluessel(F, 'const k = "notifications:kv";')).toEqual([]);
  });
  it("un banc qui nomme une clé pour prouver qu'elle n'est pas lue reste permis", () => {
    expect(regelSchluessel("src/modules/planspiel1215/lesen/__tests__/signale.test.js", 'expect(html).not.toContain("tagesbericht:aufbewahrung_loeschen");')).toEqual([]);
  });
});

describe("H4 ② clés qui suppriment des données réelles — tout src/modules/planspiel1215/**", () => {
  it("aucune de ces clés lue ni affichée", () => { expect(bericht(pruefeAlle(regelSchluessel))).toBe(""); });
});
