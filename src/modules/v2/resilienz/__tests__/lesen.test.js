// V2 · T-C · lecteur lesen/suchauftrag.js : la tâche de recherche reçoit les liens EXISTANTS (suchLinks, suchFiche), sans appel réseau.
import { describe, it, expect } from "vitest";
import { suchAuftragMitLinks } from "../lesen/suchauftrag.js";
import { naechteDecken } from "../index.js";

describe("tâche de recherche d'un lit", () => {
  it("liens et fiche produits par entscheidung.js, verdict zu_bestaetigen conservé", () => {
    const r = naechteDecken({ bedarf: { engagementId: "C", personen: ["P"], anreise: "2026-12-15", abreise: "2026-12-16", ort: "Musterstadt" } });
    const a = suchAuftragMitLinks(r.suchAuftrag);
    expect(a.zustand).toBe("zu_bestaetigen");
    expect(Array.isArray(a.links) || typeof a.links === "object").toBe(true);
    expect(a.fiche).toBeTruthy();
    expect(suchAuftragMitLinks(null)).toBeNull();
  });
});
