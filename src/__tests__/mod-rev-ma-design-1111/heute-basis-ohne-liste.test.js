// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R6) — heuteBasis (la liste « déjà lue » de Heute) : une Lage dont le Kompass du jour ou
//  les Nachweise du mois sont marqués « gelesen » mais SANS liste (donnée ancienne, réponse partielle) levait
//  (« Cannot read properties of undefined (reading 'slice' / 'length') ») et cassait le calcul de toute la liste de Heute.
//  Attendu : pas de ligne Kompass / Nachweise, les autres lignes restent.
// ============================================================
import { describe, it, expect } from "vitest";
import { heuteBasis } from "../../modules/ma-design/heuteBasis.js";

describe("revue 11.11 · heuteBasis : Kompass / Nachweise lus mais sans liste", () => {
  it("ne lève pas et garde les autres lignes", () => {
    const lage = { bestaetigen: { unbestaetigt: 2, geaendert: 0 },
      horizonte: [{ id: "heute", kompass: { gelesen: true } }, { id: "monat", nachweise: { gelesen: true } }] };
    let tun;
    expect(() => { tun = heuteBasis({ lage }); }).not.toThrow();
    expect(tun.map((z) => z.id)).toEqual(["bestaetigen"]);
  });
  it("avec ses listes, comme avant", () => {
    const lage = { horizonte: [{ id: "heute", kompass: { gelesen: true, punkte: [{ id: "p1", text: "PSA prüfen", baustelle: "BS-014" }] } },
      { id: "monat", nachweise: { gelesen: true, liste: [{ stueck: { name: "Bahnarzt", gueltigBis: "2026-12-01" } }] } }] };
    const tun = heuteBasis({ lage });
    expect(tun.map((z) => z.id)).toEqual(["k-p1", "nachweise"]);
    expect(tun[1].sub).toBe("Bahnarzt · gültig bis 01.12.2026");
  });
});
