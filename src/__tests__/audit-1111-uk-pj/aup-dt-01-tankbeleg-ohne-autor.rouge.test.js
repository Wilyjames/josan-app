// AUDIT 1111 · aup-dt-01 — ancien constat VT #124 (VT2609 app-befunde), ENCORE
// PRÉSENT : un Tankbeleg déposé directement (kraftstoff tankbelegDirektAnlegen
// pose `erfasstVon`) s'affiche « ⛽ — » au Postfach de la Baustelle :
// dateien/logic.js postfachKraftstoff ne lit que la demande (`anf.name`).
import { describe, it, expect } from "vitest";
import { postfachKraftstoff } from "../../modules/dateien/logic.js";

describe("aup-dt-01 · le Postfach nomme qui a déposé le Tankbeleg", () => {
  it("Beleg sans demande, erfasstVon « Person A » → maName « Person A »", () => {
    const r = postfachKraftstoff({ belege: [{ id: "b1", dateiId: "f1", erfasstVon: "Person A", transaktionId: null }], transaktionen: [], anfragen: [] },
      { key: "K", title: "Baustelle Test" }, { b1: { baustelleKey: "K" } });
    expect(r.belege[0].maName).toBe("Person A");
  });
});
