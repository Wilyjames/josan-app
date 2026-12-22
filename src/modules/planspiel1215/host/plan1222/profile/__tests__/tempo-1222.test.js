// La case d'un cas se cherche dans le plan entier (25 semaines) : construit UNE fois par lecture du plan, jamais à chaque redessin de la ville.
import { describe, it, expect } from "vitest";
import { zelleAus, zelleJeLesung } from "../quellen1222.js";
describe("profile · tempo", () => {
  it("même liste de semaines → la même recherche ; une relecture → une neuve ; pas lue → comme avant", () => {
    const w = []; expect(zelleJeLesung(w)).toBe(zelleJeLesung(w)); expect(zelleJeLesung(w)).not.toBe(zelleJeLesung([])); expect(zelleJeLesung(null)({ sid: "x" })).toBe(zelleAus(null)({ sid: "x" }));
  });
});
