// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F5. « IN SCHULUNG » PERDAIT SA FIN.
//  Une Schulung s'enregistre { datum, bisDatum } (verwaltung). Le verrou lit
//  bien `bisDatum` ; le MOTIF rendu à l'écran, lui, ne lisait que `bis` :
//  une formation du 02.03 au 06.03 se disait « 2.3.2026 » seulement.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsKontext, darfEingeplantWerden, SPERRE } from "../logic.js";

const ma = { id: "m1", name: "Anna Muster" };
const grund = (s) => {
  const k = planungsKontext({ stammdaten: { mitarbeiter: [ma] }, qualis: [], schulungen: [s] });
  return darfEingeplantWerden(ma, { datum: new Date(2026, 2, 4), funktion: "Sipo" }, k).gruende.find((g) => g.code === SPERRE.SCHULUNG);
};

describe("Porte — le motif « in Schulung » porte toute la période", () => {
  it("forme réelle { datum, bisDatum }", () => {
    expect(grund({ mitarbeiterId: "m1", thema: "SKT", datum: "2026-03-02", bisDatum: "2026-03-06" }))
      .toMatchObject({ von: "2026-03-02", bis: "2026-03-06" });
  });
  it("forme { von, bis } inchangée, et un seul jour reste un seul jour", () => {
    expect(grund({ mitarbeiterId: "m1", von: "2026-03-02", bis: "2026-03-05" })).toMatchObject({ von: "2026-03-02", bis: "2026-03-05" });
    expect(grund({ mitarbeiterId: "m1", datum: "2026-03-04" })).toMatchObject({ von: "2026-03-04", bis: "2026-03-04" });
  });
});
