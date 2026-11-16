// ============================================================
//  REV-DATENCENTER 1111 · A1 — UNE ÉCHÉANCE ÉCRITE À L'ALLEMANDE.
//
//  `gueltigTag` (logic.js) gardait un jour ISO tel quel et passait tout le
//  reste à `new Date(...)`, qui lit « 05.10.2026 » comme MM.JJ : le 10 MAI.
//  Un titre valable jusqu'au 5 octobre se disait échu dès le 11 mai (et un
//  « 13.10.2026 » n'était plus une date du tout). Une échéance tapée à la
//  main ou reprise d'un import arrive sous cette forme.
// ============================================================
import { describe, it, expect } from "vitest";
import { sammleDokumente } from "../../modules/datencenter/logic.js";

const gueltig = (ablaufAm) => sammleDokumente({ verwaltung: { dokumentTypen: [], maDokumente: [
  { id: "d1", mitarbeiterId: "m1", typId: "t", fname: "titel.pdf", dateiId: "f1", ablaufAm },
] } })[0].gueltigBis;

describe("A1 · l'échéance JJ.MM.AAAA se lit jour, mois, année", () => {
  it("« 05.10.2026 » → 2026-10-05 (pas le 10 mai)", () => expect(gueltig("05.10.2026")).toBe("2026-10-05"));
  it("« 13.10.2026 » → 2026-10-13 (pas « pas de date »)", () => expect(gueltig("13.10.2026")).toBe("2026-10-13"));
  it("« 5.1.2027 » → 2027-01-05", () => expect(gueltig("5.1.2027")).toBe("2027-01-05"));
  it("« 31.02.2026 » n'est pas un jour → aucune échéance inventée", () => expect(gueltig("31.02.2026")).toBe(null));
  it("l'ISO et l'instant restent lus comme avant", () => {
    expect(gueltig("2026-10-05")).toBe("2026-10-05");
    expect(gueltig(null)).toBe(null);
  });
});
