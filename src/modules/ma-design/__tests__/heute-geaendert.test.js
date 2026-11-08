// ============================================================
//  08.11.2026 · MA-DESIGN (A 07:59Z) — « Schichten bestätigen · 5 offen · eine davon geändert » (heute-*.png).
//  ① lageMitarbeiter compte les Schichten « geaendert » de wochenStatus (le statut de Plan), porte chargée seulement ;
//  ② heuteBasis l'ajoute à la ligne (« eine davon », « n davon »), jamais plus que les ouvertes.
//  Mutant tué : heuteBasis qui ignore `geaendert` (②) ; une porte absente qui compterait quand même (①).
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../bestaetigung/logic.js", () => ({
  wochenStatus: (week) => new Map((week.st || []).map(([id, st]) => [id, { st }])),
}));

const { geaenderteSchichten } = await import("../../../lib/smart/lageMitarbeiter.js");
const { heuteBasis } = await import("../heuteBasis.js");

describe("Heute · « eine davon geändert »", () => {
  it("① le compte vient de wochenStatus, semaine par semaine ; sans porte chargée : 0", () => {
    const data = { weeks: [{ st: [["a", "geaendert"], ["b", "offen"]] }, { st: [["c", "geaendert"]] }] };
    const schichten = [{ id: "a", wi: 0 }, { id: "b", wi: 0 }, { id: "c", wi: 1 }, { id: "x" }];
    expect(geaenderteSchichten(data, schichten, { conf: {}, conf2: {} })).toBe(2);
    expect(geaenderteSchichten(data, schichten, null)).toBe(0);
  });
  it("② la ligne dit « 5 offen · eine davon geändert », « 2 davon geändert », ou rien", () => {
    const lage = (g) => ({ naechste: { unbestaetigt: true, baustelle: "BS-014" }, horizonte: [{ id: "woche", stand: "offen", unbestaetigt: 5, geaendert: g }] });
    const zeile = (g) => heuteBasis({ lage: lage(g) }).find((z) => z.id === "bestaetigen");
    expect(zeile(1).sub).toBe("5 offen · eine davon geändert");
    expect(zeile(2).sub).toBe("5 offen · 2 davon geändert");
    expect(zeile(0).sub).toBe("5 offen");
  });
});
