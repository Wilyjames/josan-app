// 07.11.2026 · B.k7 — la porte client du Tausch : pure, aucune règle recopiée.
import { describe, it, expect } from "vitest";
import { TAUSCH_STATUS, TAUSCH_TYP, neueTauschId, tauschSchicht, tauschFuerDich, tauschZuEntscheiden } from "../tauschRepository.js";

describe("tauschRepository", () => {
  it("le 8e type et ses sept états, deux ouverts", () => {
    expect(TAUSCH_TYP).toBe("tausch");
    expect(Object.keys(TAUSCH_STATUS)).toEqual(["vorgeschlagen", "angenommen", "abgelehnt", "zurueckgezogen", "genehmigt", "verworfen", "hinfaellig"]);
    expect(Object.entries(TAUSCH_STATUS).filter(([, s]) => s.offen).map(([k]) => k)).toEqual(["vorgeschlagen", "angenommen"]);
    expect(JSON.stringify(TAUSCH_STATUS)).not.toMatch(/Aufgabe/);
  });
  it("la clé de Schicht « woche_bi_d_pi »", () => {
    expect(tauschSchicht("02.11-08.11.26_1_3_0")).toEqual({ woche: "02.11-08.11.26", bi: 1, d: 3, pi: 0 });
    expect(tauschSchicht("KW45_0_1")).toBeNull();
    expect(tauschSchicht("KW45_a_1_0")).toBeNull();
    expect(tauschSchicht(null)).toBeNull();
  });
  it("Für dich et Dispo : un filtre, rien de recalculé", () => {
    const l = { eintraege: [{ id: "a", fuer_dich: true, status: "vorgeschlagen" }, { id: "b", fuer_dich: false, status: "angenommen" }] };
    expect(tauschFuerDich(l).map((x) => x.id)).toEqual(["a"]);
    expect(tauschZuEntscheiden(l).map((x) => x.id)).toEqual(["b"]);
    expect(tauschFuerDich(null)).toEqual([]);
  });
  it("une id stable pour un même clic", () => {
    expect(neueTauschId(1, () => 0)).toBe(neueTauschId(1, () => 0));
    expect(neueTauschId(1, () => 0)).toMatch(/^[A-Za-z0-9._:-]{1,80}$/);
  });
});
