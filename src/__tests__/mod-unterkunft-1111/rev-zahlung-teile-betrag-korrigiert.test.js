// REV-1111 — un versement réparti sur deux baux du même mois : après un échec,
// le montant corrigé (900 → 950) refait la répartition ; le même geste rejoué
// à l'identique garde la sienne.
import { describe, it, expect } from "vitest";
import { zahlungTeileFuer } from "../../modules/unterkunft/schirmRegeln.js";

const Z = [
  { id: "z-a", unterkunftId: "h1", vertragId: "v1", monat: "2026-11", betragSoll: 600, betragIst: 0, status: "Offen" },
  { id: "z-b", unterkunftId: "h1", vertragId: "v2", monat: "2026-11", betragSoll: 400, betragIst: 0, status: "Offen" },
];
const summe = (t) => Math.round(t.reduce((s, x) => s + x.betrag, 0) * 100) / 100;

describe("REV-1111 · zahlungTeileFuer", () => {
  it("montant corrigé après échec → nouvelle répartition, somme = nouveau montant", () => {
    const a = zahlungTeileFuer({}, "r1", Z, "h1", "2026-11", 900);
    expect(summe(a.teile)).toBe(900);
    const b = zahlungTeileFuer(a.cache, "r1", Z, "h1", "2026-11", 950);
    expect(summe(b.teile)).toBe(950);
  });
  it("même geste rejoué (même clef, même montant) → la même répartition, objet compris", () => {
    const a = zahlungTeileFuer({}, "r1", Z, "h1", "2026-11", 900);
    const b = zahlungTeileFuer(a.cache, "r1", [], "h1", "2026-11", 900);   // la liste a bougé entre-temps : on garde le geste
    expect(b.teile).toBe(a.teile);
  });
  it("clef neuve → répartition neuve", () => {
    const a = zahlungTeileFuer({}, "r1", Z, "h1", "2026-11", 900);
    expect(zahlungTeileFuer(a.cache, "r2", Z, "h1", "2026-11", 900).teile).not.toBe(a.teile);
  });
});
