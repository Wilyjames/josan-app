// Contre-relecture kosten-k02 K08 — la carte Finanzen (kraftstoffJeEinsatz) range une position
// par Einsatz du même jour, sinon de la même semaine. La Belegdifferenz est datée du jour de la
// Prüfung (décision 33) et la Rückzahlung du jour où elle est soldée : sans Einsatz du chantier
// cette semaine-là, la correction se perd → Finanzen montre l'avance brute, la Statistik le net.
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff } from "../../modules/statistik/sammler.js";
import { kraftstoffJeEinsatz } from "../../modules/statistik/finanzenKraftstoff.js";

describe("K08b", () => {
  it("Beleg 75 € contrôlé deux semaines après la Schicht : Finanzen = Statistik = 75 €", () => {
    const fuelreq = {
      anfragen: [{ id: "a1", maId: "m", name: "T", status: "abgeschlossen", betragFreigegeben: 100, createdAt: "2026-10-05T07:00:00Z", schichtInfo: { baustelle: "BS-A", datum: "2026-10-05" } }],
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 100 }],
      belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: 75, betragAusgezahlt: 100, geprueftAm: "2026-10-20T10:00:00Z" }] };
    const pos = kostenAusKraftstoff(fuelreq, {});
    const statistik = pos.filter((p) => p.baustelle === "BS-A").reduce((s, p) => s + p.betrag, 0);
    const e = { id: "e1", baustelle: "BS-A", date: new Date(2026, 9, 5, 12), net: 480 };
    const fuel = kraftstoffJeEinsatz({ valid: [e], fuelBy: {}, netBy: { e1: 480 } }, { abgeleiteteKosten: pos, echterKraftstoff: new Set(["BS-A"]) });
    expect(statistik, "témoin Statistik").toBe(75);
    expect(Math.round(fuel(e) * 100) / 100, "ROUGE si la Belegdifferenz se perd").toBe(75);
  });
});
