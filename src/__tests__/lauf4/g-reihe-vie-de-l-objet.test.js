// ============================================================
//  05.11.2026 — L'ORDRE DE VIE D'UN OBJET (fiche `reihe`, kontrollen.mjs).
//  Course 8 : `bewerten` se jouait avant `erfassen` (l'écart n'existait pas),
//  `lehreSchliessen` avant `lehreSchreiben`. Une fiche qui dit `reihe` passe
//  APRÈS les portes du même jour qui n'en disent pas ; les autres ne bougent pas.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { erzeugeKontrollen } from "../../../scripts/v10/lauf4/kontrollen.mjs";

let G;
const uhr = (id) => { const g = G.find((x) => x.id === id); expect(g, id).toBeTruthy(); return g.uhr; };
describe("reihe : l'objet naît avant qu'on le touche", () => {
  beforeAll(() => {
    G = Object.values(erzeugeKontrollen().tage).flat();
  });
  it("l'écart est saisi avant d'être évalué", () => {
    expect(uhr("2026-12-02|einsatzleiter|passage|nichtkonformitaetenRepository.erfassen#kontrolle")
      < uhr("2026-12-02|qm|passage|nichtkonformitaetenRepository.bewerten#kontrolle")).toBe(true);
  });
  it("la Lehre est écrite avant d'être fermée", () => {
    expect(uhr("2026-12-08|teamleiter|passage|lehrenRepository.lehreSchreiben#kontrolle")
      < uhr("2026-12-08|teamleiter|passage|lehrenRepository.lehreSchliessen#kontrolle")).toBe(true);
  });
});
