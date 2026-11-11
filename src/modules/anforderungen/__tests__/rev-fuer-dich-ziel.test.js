// REVUE anforderungen 11.11 · R4 — une ligne « Für dich » sans champ `fluss` (donnée ancienne, monde de démo, autre
// lecteur) gardait `fluss` du type mais perdait son `ziel` : le tap sur « Leistungsnachweis senden » ne menait nulle part.
import { describe, it, expect } from "vitest";
import { fuerDichKarte } from "../fuerDichAnsicht.js";

const basis = { id: "x", details: {}, faelligkeit: { gruppe: "spaeter", etikett: "morgen" } };
describe("R4 · le tap mène au flux du type, même sans `fluss` du serveur", () => {
  it("ln_anfordern sans fluss → Plan ; tankbeleg → Tank ; checkliste → sur place", () => {
    expect(fuerDichKarte({ ...basis, typ: "ln_anfordern" })).toMatchObject({ fluss: "ln", ziel: "plan" });
    expect(fuerDichKarte({ ...basis, typ: "tankbeleg_anfordern" }).ziel).toBe("tank");
    expect(fuerDichKarte({ ...basis, typ: "checkliste" }).ziel).toBeNull();
  });
  it("le fluss du serveur prime ; un fluss inconnu → aucun ziel", () => {
    expect(fuerDichKarte({ ...basis, typ: "ln_anfordern", fluss: "kraftstoff" }).ziel).toBe("tank");
    expect(fuerDichKarte({ ...basis, typ: "quatsch", fluss: "toString" }).ziel).toBeNull();
    expect(fuerDichKarte({ ...basis, typ: "quatsch" }).ziel).toBeNull();
  });
});
