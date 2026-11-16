// ============================================================
//  08.11.2026 · MA-DESIGN (A 07:59Z) — « Schichten bestätigen · 5 offen · eine davon geändert » (heute-*.png).
//  ① lageMitarbeiter compte les Schichten « geaendert » de wochenStatus (le statut de Plan), porte chargée seulement ;
//  ② heuteBasis l'ajoute à la ligne (« eine davon », « n davon »), jamais plus que les ouvertes.
//  ③ (A, C.rel-cets y8d2) le câblage de bout en bout : lageMitarbeiter → horizonte.woche.geaendert === 1 → la ligne.
//  Mutant tué : heuteBasis qui ignore `geaendert` (②) ; une porte absente qui compterait quand même (①) ;
//  lageMitarbeiter.js `geaendert: 0` au lieu de geaenderteSchichten(data, drin) (③) ; le plafond Math.min retiré (②).
// ============================================================
import { describe, it, expect, vi } from "vitest";

vi.mock("../../bestaetigung/logic.js", () => ({
  wochenStatus: (week) => new Map((week.st || []).map(([id, st]) => [id, { st }])),
}));
// ③ : la porte de confirmation chargée, et les Schichten de la personne (lundi 09.11 et mardi 10.11, semaine 0).
const MO = new Date(2026, 10, 9).toISOString();
vi.mock("../../../lib/woche.js", async (orig) => ({ ...(await orig()),
  bestaetigungsTorLesen: () => ({ conf: {}, conf2: {} }),
  nextShifts: () => [{ id: "a", wi: 0, monday: MO, tag: 0, baustelle: "BS-014", unbestaetigt: true },
    { id: "b", wi: 0, monday: MO, tag: 1, baustelle: "BS-014", unbestaetigt: true }],
}));

const { geaenderteSchichten } = await import("../../../lib/smart/lageMitarbeiter.js");
const { heuteBasis } = await import("../heuteBasis.js");
const { lageMitarbeiter } = await import("../../../lib/smart/lageMitarbeiter.js");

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
    // le plafond : jamais plus de « geändert » que d'ouvertes
    const zwei = heuteBasis({ lage: { naechste: { unbestaetigt: true }, horizonte: [{ id: "woche", stand: "offen", unbestaetigt: 2, geaendert: 3 }] } }).find((z) => z.id === "bestaetigen");
    expect(zwei.sub).toBe("2 offen · 2 davon geändert");
  });
  it("③ de bout en bout : une Schicht geändert dans la semaine → horizonte.woche.geaendert === 1 → « … · eine davon geändert »", () => {
    const data = { weeks: [{ st: [["a", "geaendert"], ["b", "offen"]] }] };
    const lage = lageMitarbeiter({ data, person: { name: "MA-13", maId: "ma-13" }, jetzt: new Date(2026, 10, 9, 6, 30), dossiers: [] });
    const woche = lage.horizonte.find((h) => h.id === "woche");
    expect(woche.unbestaetigt).toBe(2);
    expect(woche.geaendert).toBe(1);
    expect(heuteBasis({ lage }).find((z) => z.id === "bestaetigen").sub).toBe("2 offen · eine davon geändert");
  });
});
