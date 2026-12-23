import { describe, it, expect } from "vitest";
import { zurueckText } from "../planSenden.js";
const T = (name, datum, scheine) => ({ name, datum, scheine });
describe("la fenêtre d'envoi dit qui est retenu, quel jour et pourquoi", () => {
  it("une ligne par personne, jours et Nachweise réunis", () => {
    expect(zurueckText({ grund: "", treffer: [T("Testa Eins", "2026-12-24", ["SiPo-Schein"]), T("Testa Eins", "2026-12-25", ["SiPo-Schein"]), T("Testo Zwei", "2026-12-24", ["Sehtest"])] }))
      .toBe("Zurückgehalten: Testa Eins (24.12., 25.12. · SiPo-Schein abgelaufen); Testo Zwei (24.12. · Sehtest abgelaufen)");
  });
  it("rien de retenu, ou envoi motivé par la direction : rien", () => {
    for (const n of [null, { treffer: [] }, { grund: "genehmigt", treffer: [T("Testa Eins", "2026-12-24", ["SiPo"])] }]) expect(zurueckText(n)).toBe("");
  });
});
