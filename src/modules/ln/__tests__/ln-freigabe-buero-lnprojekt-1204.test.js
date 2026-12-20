// ============================================================
//  M10-C5 (04.12.2026) — D-C2-5 sous la clé ln:freigabe_buero_lnprojekt_1204 : la garde de la Freigabe d'un LN Büro né du plan
//  (lnProjekt posé, sans variante). AUS = hier (permis sans signature) ; AN = refus nommé tant que la zone bureau n'est pas signée.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { bueroFreigabeRefus } from "../projektBuero.js";

const dok = (mehr = {}) => ({ id: "dok-erf-1", vorlage: "LNW-INFRAGO", version: 1, lnProjekt: "erfunden-e990000010", zustand: "Entwurf", ...mehr });
const BASIS = { "ln:projekt_buero_1203": "an" };
afterEach(() => _readFromFuerBank(null));

describe("D-C2-5 — Freigabe d'un LN Büro né du plan", () => {
  it("AUS (absente, « aus ») : comme hier, la garde ne le voit pas (null)", () => {
    for (const w of [undefined, "aus"]) {
      _readFromFuerBank({ ...BASIS, ...(w ? { "ln:freigabe_buero_lnprojekt_1204": w } : {}) });
      expect(bueroFreigabeRefus({ dokument: dok() })).toBeNull();
    }
  });
  it("AN : refus nommé sans signature du bureau ; permis une fois la zone ln_management signée", () => {
    _readFromFuerBank({ ...BASIS, "ln:freigabe_buero_lnprojekt_1204": "an" });
    expect(bueroFreigabeRefus({ dokument: dok() })).toMatchObject({ code: "unterschrift_vor_freigabe" });
    expect(bueroFreigabeRefus({ dokument: dok({ unterschriften: [{ zone: "ln_management", version: 1 }] }) })).toBeNull();
  });
  it("AN : un LN sans lnProjekt (hors Büro) et la clé du projet Büro AUS restent comme hier", () => {
    _readFromFuerBank({ ...BASIS, "ln:freigabe_buero_lnprojekt_1204": "an" });
    expect(bueroFreigabeRefus({ dokument: dok({ lnProjekt: "" }) })).toBeNull();
    _readFromFuerBank({ "ln:freigabe_buero_lnprojekt_1204": "an" });
    expect(bueroFreigabeRefus({ dokument: dok() })).toBeNull();
  });
});
