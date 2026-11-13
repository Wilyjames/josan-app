// AUDIT-1111 komm C6 (MINEURE) — chat/pultAntwort.js fadenGlockenEmpfaenger : un membre du fil
// absent du registre reçoit l'id slug(nom) (partnerAus) ; dispoSenden sonne alors « ma:<slug> »,
// une adresse que personne ne porte, sans le dire (privatEmpfaenger, lui, marque « unbekannt »).
// Attendu : pas de destinataire inventé. Cas inventés. ROUGE sur 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { fadenGlockenEmpfaenger } from "../../modules/chat/pultAntwort.js";

describe("AUDIT komm C6 — pas de cloche vers un slug inventé", () => {
  it("témoin : membre du registre → son id", () => {
    const r = fadenGlockenEmpfaenger({ stammdaten: { mitarbeiter: [{ id: "M-erf-1", name: "Max Erfunden" }] } }, [{ name: "Max Erfunden" }], "Nina Erfunden");
    expect(r[0].id).toBe("M-erf-1");
  });
  it("membre hors registre → aucun id slug", () => {
    const r = fadenGlockenEmpfaenger({ stammdaten: { mitarbeiter: [] } }, [{ name: "Max Erfunden" }], "Nina Erfunden");
    expect(r.map((p) => p.id)).not.toContain("max-erfunden");
  });
});
