// JUMEAU-1 · 24.12.2026 — la clé de la ville calme : éteinte, aucune marque ; allumée, la marque ; en partant, ôtée.
import { afterEach, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import { gestenAnschliessen } from "../gesten/anschluss.js";
import { RUHE_AN_MARKE, RUHE_SCHALTER, ruheAn } from "../ruheSchalter.js";

const fensterNeu = () => { const m = new Map(); return { m, fenster: { sessionStorage: { setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }, addEventListener() {}, removeEventListener() {} } }; };
afterEach(() => _readFromFuerBank({}));

describe("zwilling:ruhe_1224", () => {
  it("éteinte : pas de marque", () => {
    _readFromFuerBank({}); const { m, fenster } = fensterNeu();
    expect(ruheAn()).toBe(false); gestenAnschliessen({ rahmen: () => null, fenster }); expect(m.has(RUHE_AN_MARKE)).toBe(false);
  });
  it("allumée : la marque, ôtée en partant", () => {
    _readFromFuerBank({ [RUHE_SCHALTER]: "an" }); const { m, fenster } = fensterNeu();
    expect(ruheAn()).toBe(true); const ab = gestenAnschliessen({ rahmen: () => null, fenster }); expect(m.get(RUHE_AN_MARKE)).toBe("1");
    ab(); expect(m.has(RUHE_AN_MARKE)).toBe(false);
  });
});
