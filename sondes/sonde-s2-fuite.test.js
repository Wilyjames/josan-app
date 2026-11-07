// Sonde du relecteur C.rel-sante : ce que fehlerBereinigen laisse passer.
import { describe, it, expect } from "vitest";
import { fehlerBereinigen } from "../../modules/diagnose/errorLog.js";
describe("sonde S2 fuites", () => {
  it("URL relative avec jeton", () => { expect(fehlerBereinigen("GET /auth/v1/callback?access_token=abcSECRET failed")).not.toMatch(/SECRET/); });
  it("JWT dans le message", () => { expect(fehlerBereinigen("Invalid JWT eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ4In0.sigSECRET")).not.toMatch(/eyJ/); });
  it("nom propre", () => { expect(fehlerBereinigen("Kein Vertrag für Anna Muster")).not.toMatch(/Anna/); });
  it("téléphone espacé", () => { expect(fehlerBereinigen("Tel 0171 234 56 78")).not.toMatch(/234 56/); });
});
