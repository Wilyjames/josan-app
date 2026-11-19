// Parcours réel du 19.11.2026 : l'écran « Ergebnis » écrivait « km 71,02 » ; un kilomètre a trois décimales.
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { kmDreistellig } from "../schema.js";
import { SCHALTER_KM_DREISTELLIG, kmDreistelligAn } from "../schalter.js";

afterEach(() => _readFromFuerBank(null));

describe("kmDreistellig", () => {
  it("complète les décimales des km, seuls ou en plage, et ne touche à rien d'autre", () => {
    expect(kmDreistellig("XMS / Bf Musterstadt · km 71,02 – 72,463")).toBe("XMS / Bf Musterstadt · km 71,020 – 72,463");
    expect(kmDreistellig("X · km 12,4 – 13 · Gleis 2")).toBe("X · km 12,400 – 13,000 · Gleis 2");
    expect(kmDreistellig("km 5")).toBe("km 5,000");
    expect(kmDreistellig("km 71,440")).toBe("km 71,440");
    expect(kmDreistellig("A – 12 Uhr · km 1,25 – 2,5")).toBe("A – 12 Uhr · km 1,250 – 2,500");
    expect(kmDreistellig("ohne Kilometer")).toBe("ohne Kilometer");
    expect(kmDreistellig(null)).toBe("");
  });
  it("la clé : éteinte sans carte, allumée seulement avec le module", () => {
    expect(SCHALTER_KM_DREISTELLIG).toBe("projektierung:km_dreistellig");
    expect(kmDreistelligAn()).toBe(false);
    _readFromFuerBank({ [SCHALTER_KM_DREISTELLIG]: "an" });
    expect(kmDreistelligAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_KM_DREISTELLIG]: "an" });
    expect(kmDreistelligAn()).toBe(true);
  });
});
