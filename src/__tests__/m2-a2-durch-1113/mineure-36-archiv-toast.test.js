// M2.a2-durch (13.11) — FAUTE-A2-partiels-36 (mineure) : « Unterhaltung archiviert »
// s'affichait même quand `archivieren` rendait `{fehler:"keinFaden"}` ou `{schon:true}`.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const J = readFileSync(new URL("../../modules/mitteilungen/components/MitteilungenZentrale.jsx", import.meta.url), "utf8");
const R = readFileSync(new URL("../../modules/chat/repository.js", import.meta.url), "utf8");

describe("FAUTE-A2-partiels-36 · le toast dit ce que la porte a rendu", () => {
  it("la porte connaît bien ces deux réponses", () => {
    expect(R).toContain("keinFaden");
    expect(R).toMatch(/schon:\s*true/);
  });
  it("l'écran lit la réponse avant de dire « archiviert »", () => {
    expect(J).toContain("const ar = await chatRepository.archivieren(z.faden.konvId");
    expect(J).toContain('ar && ar.fehler ? tt("Unterhaltung nicht gefunden — nichts archiviert")');
    expect(J).toContain('ar && ar.schon ? tt("Unterhaltung war schon archiviert")');
  });
});
