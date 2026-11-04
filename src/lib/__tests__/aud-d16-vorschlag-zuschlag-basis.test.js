// VORSCHLAG (nicht gemergt) · 04.11.2026 · AUD-D16-G5-011 — die %-Zuschläge
// auf den Grundlohn statt auf den Satz mit Funktionszusatz. Staging : Burak
// Şahin, Sa 03.10.26 (Feiertag) 11 h, 125 % × 45,20 = 621,50 € ; auf den
// Grundlohn 43,20 wären es 594,00 € (Δ 27,50 €).
import { describe, it, expect } from "vitest";
import { lohnVoll, zuschlaegeFuer, rateFor, statusWirkung } from "../lohn.js";

const SD = { mitarbeiter: [{ id: "m", name: "M", vertrag: "vollzeit_168" }],
  loehne: { m: { std: 40 } }, funktionsZusaetze: { "100 SI": 2, SI: 2 } };
const e = { id: "x", name: "M", funktion: "100 SI", von: "07:00", bis: "15:30", net: 480, status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") };
const sonntag = new Date(2026, 9, 18);

describe("VORSCHLAG AUD-D16-G5-011 · Basis = Grundlohn", () => {
  it("der Satz trägt den Funktionszusatz, die Zuschläge nicht", () => {
    const rate = rateFor(SD, "m", "100 SI", sonntag);
    const L = lohnVoll(SD, e, sonntag, null);
    expect(L.rate).toBe(rate);
    expect(L.zuBasis).toBe(40);
    expect(L.zu.sum).toBeCloseTo(zuschlaegeFuer(SD, e, sonntag, 40).sum, 6);
    if (rate !== 40) expect(L.zu.sum).toBeLessThan(zuschlaegeFuer(SD, e, sonntag, rate).sum);
  });
});
