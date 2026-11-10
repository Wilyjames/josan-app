// MOD-MAB3 5 · Teilannahme : die Prüfung (uebGrund) las « 2,0 » als 2 und gab den Knopf frei, der Versand rechnete mit
// Number("2,0") → 0 : « angenommen 0 » ging an das Lager, die Anzeige « Abgelehnt (geht zurück) » zeigte alles. Eine Lesart.
import { describe, it, expect } from "vitest";
import { teilMenge, uebGrund } from "../../modules/maB3/materialUebergabe.js";

describe("Teilannahme : eine Lesart der Menge", () => {
  it("was die Prüfung annimmt, liest der Versand gleich", () => {
    for (const [roh, n] of [["2", 2], ["2,0", 2], ["2.0", 2], [" 3 ", 3], [4, 4]]) {
      expect(uebGrund({ art: "teil", menge: 5, draussen: 5, erhalten: roh, grund: "Rest fehlt", zustand: "einsatzbereit" })).toBe("");
      expect(teilMenge(roh)).toBe(n);
    }
  });
  it("leer, unlesbar → 0 (und die Prüfung hält den Knopf)", () => {
    for (const roh of ["", null, undefined, "abc", "2,5x"]) expect(teilMenge(roh)).toBe(0);
    expect(uebGrund({ art: "teil", menge: 5, draussen: 5, erhalten: "2,5", grund: "x", zustand: "einsatzbereit" })).not.toBe("");
  });
});
