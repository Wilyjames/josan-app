// V2 · T-C · lecteur lesen/suchauftrag.js : la tâche de recherche reçoit les liens EXISTANTS (suchLinks, suchFiche),
// INJECTÉS par l'appelant ; le banc les importe (le lot, jamais : entscheidung.js atteint la paie).
import { describe, it, expect } from "vitest";
import { suchAuftragMitLinks } from "../lesen/suchauftrag.js";
import { naechteDecken } from "../index.js";
import { suchLinks, suchFiche } from "../../../unterkunft/entscheidung.js";

const auftrag = () => naechteDecken({ bedarf: { engagementId: "C", personen: ["P"], anreise: "2026-12-15", abreise: "2026-12-16", ort: "Musterstadt" } }).suchAuftrag;

describe("tâche de recherche d'un lit", () => {
  it("liens et fiche produits par entscheidung.js injecté, verdict zu_bestaetigen conservé, rien n'est réservé", () => {
    const a = suchAuftragMitLinks(auftrag(), { suchLinks, suchFiche });
    expect(a.zustand).toBe("zu_bestaetigen");
    expect(a.links).toEqual(suchLinks({ ort: "Musterstadt", anreise: "2026-12-15", abreise: "2026-12-16", personen: 1 }));
    expect(a.fiche).toBeTruthy();
    expect(a).toMatchObject({ werkzeuge: "gelesen", bucht: false, externeSuche: "aus" });
  });
  it("sans outil : la tâche reste, sans liens, « nicht gelesen »", () => {
    expect(suchAuftragMitLinks(auftrag())).toMatchObject({ links: [], fiche: "", werkzeuge: "nicht gelesen" });
    expect(suchAuftragMitLinks(null)).toBeNull();
  });
});
