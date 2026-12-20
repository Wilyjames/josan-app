// V2 · C2-RELECTURE (F29, lot 2, 19.12.2026) — gedaechtnis/voreinstellung.js `reihenBegrenzen` (clé
// concept:v2_gedaechtnis_1216) : `wochen` = 0 ou négatif → slice(-0) / slice(3) gardait TOUT ou presque ; une valeur
// non entière ou < 1 prend la valeur par défaut posée (12 semaines, VOREINSTELLUNG.verlaufWochen). À lancer en UTC ET Berlin.
import { describe, it, expect } from "vitest";
import { reihenBegrenzen, VOREINSTELLUNG } from "../voreinstellung.js";

const montage = Array.from({ length: 15 }, (_, i) => new Date(Date.UTC(2026, 8, 7 + 7 * i)).toISOString().slice(0, 10));
const reihe = { 1: montage.map((montag, i) => ({ montag, wert: i })) };

describe("concept 15.1 · relecture 2 — ungültige Wochenzahl → Voreinstellung", () => {
  for (const w of [0, -1, 1.5]) {
    it(`wochen = ${JSON.stringify(w)} → ${VOREINSTELLUNG.verlaufWochen.wert} Wochen`, () => {
      expect(reihenBegrenzen(reihe, w)[1]).toHaveLength(VOREINSTELLUNG.verlaufWochen.wert);
    });
  }
  it("gültig : unverändert", () => {
    expect(reihenBegrenzen(reihe, 4)[1].map((p) => p.wert)).toEqual([11, 12, 13, 14]);
    expect(reihenBegrenzen(reihe)[1]).toHaveLength(12);
  });
});
