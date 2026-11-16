// ============================================================
//  AUDIT D'UN DOMAINE · smart · 11.11.2026 — S4 : le bilan range un geste dans le jour de Berlin, pas dans celui de l'UTC.
//  Banc de COMPORTEMENT (la fonction est jouée, le composant monté) ; monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { bilanzFuer } from "../../lib/smart/bilanz.js";

describe("S4 · le bilan range un geste dans le jour de Berlin", () => {
  const E = (id) => ({ id, regel: "schicht_problem", text: "Schicht hat Problem-Status", schwere: "rot", anzahl: 1 });
  // Lundi 09.11.2026 00:30 à Berlin = dimanche 08.11. 23:30 UTC.
  const zeit = "2026-11-08T23:30:00.000Z";
  const mit = (zeitraum) => bilanzFuer({ entscheidungenVorher: [E("schicht_problem:s1")], entscheidungenNachher: [E("schicht_problem:s1")],
    verlauf: [], akten: [], zeitraum, aufschuebe: [{ id: "schicht_problem:s1", art: "abgelehnt", grund: "geprüft", zeit }] });
  it("la semaine qui commence le lundi le contient", () => {
    expect(mit({ von: "2026-11-09", bis: "2026-11-15" }).abgelehnt.liste.map((a) => a.id)).toEqual(["schicht_problem:s1"]);
  });
  it("la semaine qui finit le dimanche ne le contient pas", () => {
    expect(mit({ von: "2026-11-02", bis: "2026-11-08" }).abgelehnt.liste).toEqual([]);
  });
  it("un jour nu et un texte illisible gardent leur règle", () => {
    const b = bilanzFuer({ entscheidungenVorher: [], entscheidungenNachher: [], verlauf: [], zeitraum: { von: "2026-11-09", bis: "2026-11-15" },
      aufschuebe: [], akten: [{ id: "a1", grund: "g", zeit: "2026-11-09" }, { id: "a2", grund: "g", zeit: "irgendwann" }] });
    expect(b.geschlossen.liste.map((a) => a.id)).toEqual(["a1"]);
  });
});
