// Contre-relecture stat-kosten K11 — partages adverses.
import { describe, it, expect } from "vitest";
import { kostenAusKraftstoff } from "../modules/statistik/sammler.js";
const base = (betrag, rz) => ({
  anfragen: [{ id: "a1", maId: "m", name: "T", status: "abgeschlossen", betragFreigegeben: betrag, createdAt: "2026-10-05T07:00:00Z" }],
  transaktionen: [{ id: "t1", anfrageId: "a1", betrag }],
  belege: [{ id: "b1", transaktionId: "t1", status: "geprueft", belegBetrag: betrag, geprueftAm: "2026-10-08T10:00:00Z" }],
  rueckzahlungen: rz ? [{ id: "r1", anfrageId: "a1", status: "erledigt", betrag, erledigtAm: "2026-10-20T10:00:00Z" }] : [] });
const z = (...bs) => ({ b1: { ziele: bs.map((b, i) => ({ baustelleKey: "2026-10-05|" + i, baustelle: b })), von: "LN" } });
const je = (fr, zu) => { const o = {}; for (const p of kostenAusKraftstoff(fr, { tankbelegZuordnung: zu })) o[p.baustelle] = Math.round(((o[p.baustelle] || 0) + p.betrag) * 100) / 100; return o; };
describe("K11b", () => {
  it("100 € en 3 : centimes justes, somme 100", () => {
    const o = je(base(100), z("A", "B", "C"));
    expect(Object.values(o).reduce((s, x) => s + x, 0)).toBeCloseTo(100, 2);
    expect(Object.values(o).sort()).toEqual([33.33, 33.33, 33.34]);
  });
  it("deux Kästen du même chantier : tout au chantier", () => { expect(je(base(100), z("A", "A"))).toEqual({ A: 100 }); });
  it("avance rendue en entier : net 0 sur chaque chantier", () => { expect(je(base(100, true), z("A", "B"))).toEqual({ A: 0, B: 0 }); });
});
