// AUDIT 1111 · aup-pj-02 — adresseZerlegen (lib/baustellen-adresse.js:91) prend la
// dernière partie d'une adresse sans PLZ, en trois morceaux, pour le PAYS.
import { describe, it, expect } from "vitest";
import { adresseZerlegen } from "../../lib/baustellen-adresse.js";

describe("aup-pj-02 · une ville n'est pas un pays", () => {
  it("« Industriestraße 5a, Werk 2, Mannheim » : Land ≠ Mannheim", () => {
    const z = adresseZerlegen("Industriestraße 5a, Werk 2, Mannheim");
    expect(z.land).not.toBe("Mannheim");
  });
});
