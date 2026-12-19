// C 1219d (COORD2 11:38Z) — le bouchon vite de la paie rend une valeur de la FORME attendue par l'importeur :
// une CONSTANTE (MAJUSCULES) est un tableau vide gelé, pas une fonction. Rouge-garde corrigé : src/lib/sentinelle.js:253
// (new Set(ABZUG_LOHNARTEN)) ne se chargeait pas (« function is not iterable »), donc pupitre-1217, speicher-r6…
// Aucun fichier de paie n'est lu : le bouchon ne dépend que des noms importés par le code non-paie.
import { describe, it, expect } from "vitest";
import * as sentinelle from "../lib/sentinelle.js";

describe("bouchon de paie : formes", () => {
  it("① sentinelle.js se charge ; la constante de paie qu'il ré-exporte est un tableau vide gelé (le bouchon, pas la paie)", () => {
    expect(Array.isArray(sentinelle.ABZUG_LOHNARTEN)).toBe(true);
    expect(sentinelle.ABZUG_LOHNARTEN).toHaveLength(0);
    expect(Object.isFrozen(sentinelle.ABZUG_LOHNARTEN)).toBe(true);
  });
  it("② sous le bouchon, tout numéro compte dans le brut (la sentinelle parle, jamais elle ne se tait)", () => {
    expect(sentinelle.istBruttoLohnart(2000)).toBe(true);
  });
});
