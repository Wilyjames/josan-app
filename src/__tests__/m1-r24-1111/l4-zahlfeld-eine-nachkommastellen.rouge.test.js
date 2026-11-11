// ============================================================
//  M1.r24 · lot 4 (paie et montants) — src/lib/zahlEingabe.js:63 (`zahlEingabeLesen`).
//
//  Cinq champs de la maison n'acceptent qu'UNE décimale (`<ZahlFeld nachkomma={1}>` :
//  Verbrauch l/100 km de la Fahrgemeinschaft, tolérances du Kraftstoff, Urlaubsanspruch
//  du Büro, km du tableau carburant). Qui y tape « 7,55 » lit sous le champ :
//      « Höchstens 1 Nachkommastellen »
//  — un pluriel après « 1 ». Le motif est une phrase d'écran (role="alert") ; il doit
//  se dire « Höchstens 1 Nachkommastelle ».
// ============================================================
import { describe, it, expect } from "vitest";
import { zahlEingabeLesen } from "../../lib/zahlEingabe.js";

describe("zahlEingabeLesen — le motif du refus s'accorde avec le nombre", () => {
  it("contrôle : deux décimales permises → « Höchstens 2 Nachkommastellen »", () => {
    expect(zahlEingabeLesen("7,555").fehler).toBe("Höchstens 2 Nachkommastellen");
  });
  it("une décimale permise → « Höchstens 1 Nachkommastelle » (singulier)", () => {
    const r = zahlEingabeLesen("7,55", { nachkomma: 1 });
    expect(r.wert).toBe(null);
    expect(r.fehler).toBe("Höchstens 1 Nachkommastelle");
  });
});
