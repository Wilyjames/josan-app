// REV-1111 — deux Schichten qui se recouvrent de deux minutes ne s'écrivent
// pas « überschneiden sich um 0 h ».
import { describe, it, expect } from "vitest";
import { erholungGrund } from "../../modules/unterkunft/pruefung.js";
const fall = (h) => ({ erholung: { gemessen: true, anzahl: 1, kleinsteStunden: h } });
describe("REV-1111 · erholungGrund", () => {
  it("chevauchement de 2 min → « weniger als 0,1 h »", () => {
    expect(erholungGrund(fall(-2 / 60))).toBe("Zwei Schichten überschneiden sich um weniger als 0,1 h (Doppeleinsatz)");
  });
  it("chevauchement de 8 h → « um 8 h », repos de 9,5 h inchangé", () => {
    expect(erholungGrund(fall(-8))).toBe("Zwei Schichten überschneiden sich um 8 h (Doppeleinsatz)");
    expect(erholungGrund(fall(9.5))).toBe("Ruhezeit zwischen zwei Schichten nur 9,5 h (ArbZG: 11 h)");
  });
});
