// AUDIT-1111 komm A5 (MINEURE) — antraege/timeline.js antragTimeline : un Antrag « entfallen »
// n'a aucun rang ; toutes les étapes sortent « offen » (aucune « aktuell », aucune « entfaellt »).
// La carte (SonstigeAntraegeBereich.jsx ~195) montre une demande en attente alors qu'elle est tombée.
// Cas inventés. ROUGE sur 32i @c15b37dde7.
import { describe, it, expect } from "vitest";
import { antragTimeline } from "../../modules/antraege/timeline.js";

describe("AUDIT komm A5 — la frise d'un Antrag entfallen ne dit pas « en attente »", () => {
  it("témoin : abgelehnt a une étape aktuell", () => {
    expect(antragTimeline({ status: "abgelehnt", typ: "vorschuss" }).some((s) => s.zustand === "aktuell")).toBe(true);
  });
  it("entfallen : pas que des étapes « offen »", () => {
    const t = antragTimeline({ status: "entfallen", typ: "vorschuss" });
    expect(t.every((s) => s.zustand === "offen")).toBe(false);
  });
});
