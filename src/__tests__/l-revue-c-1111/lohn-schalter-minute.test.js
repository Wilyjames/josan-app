// l-revue-c 11.11 — reprise de P031-F2 / audit mod-lib G5 (a/rev-lib-1111, 0506a4de3), part C.
// Règle de PAIE derrière l'interrupteur `lohn_minute_streng` (AUS par défaut, docs/schalter/lohn-minute-streng.md).
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { netMinutes, zuschlaegeFuer, istTagVersatz, lohnMinuteStrengSetzen, lohnMinuteStreng } from "../../lib/lohn.js";
import { demoData } from "../../lib/demoData.js";

describe("lohn_minute_streng AN · une minute impossible ne se paie pas", () => {
  beforeAll(() => lohnMinuteStrengSetzen(true));
  afterAll(() => lohnMinuteStrengSetzen(false));
  it("témoins : les heures justes gardent leur valeur", () => {
    expect(netMinutes("07:00", "15:00")).toBe(450);
    expect(netMinutes("22:00", "24:00")).toBe(120);
    expect(netMinutes("22:00", "24:00")).toBe(netMinutes("22:00", "00:00"));
    expect(netMinutes("07.00", "15.30")).toBe(480);
    expect(netMinutes("7.30", "15.00")).toBe(netMinutes("07:30", "15:00"));
    expect(netMinutes("25:00", "99:00")).toBe(0);
  });
  it("« 07:60 », « 07:61 », « 07:99 », « 15:75 » valent zéro", () => {
    expect(netMinutes("07:60", "15:00")).toBe(0);
    expect(netMinutes("07:61", "15:00")).toBe(0);
    expect(netMinutes("07:99", "15:00")).toBe(0);
    expect(netMinutes("07:00", "15:75")).toBe(0);
  });
  it("istTagVersatz ne déplace rien sur une heure impossible", () => {
    expect(istTagVersatz("22:00", "06:00", "01:70", "06:00")).toBe(0);
  });
  it("les majorations ne fabriquent pas de fenêtre sur une minute impossible", () => {
    const sd = demoData().stammdaten;
    const datum = new Date(2026, 10, 11);
    expect(zuschlaegeFuer(sd, { von: "20:00", bis: "05:45", net: 540 }, datum, 20).sum).toBeGreaterThan(0);
    expect(zuschlaegeFuer(sd, { von: "20:00", bis: "05:75", net: 540 }, datum, 20).sum).toBe(0);
  });
});

describe("lohn_minute_streng AUS (défaut) · la paie d'hier ne bouge pas", () => {
  it("« 07:60 » se lit encore 08:00, « 15:75 » encore 16:15", () => {
    expect(lohnMinuteStreng()).toBe(false);
    expect(netMinutes("07:60", "15:00")).toBe(netMinutes("08:00", "15:00"));
    expect(netMinutes("07:60", "15:00")).toBeGreaterThan(0);
    expect(netMinutes("07:00", "15:75")).toBe(netMinutes("07:00", "16:15"));
    expect(netMinutes("07:00", "15:00")).toBe(450);
  });
  it("les majorations aussi", () => {
    const sd = demoData().stammdaten;
    const datum = new Date(2026, 10, 11);
    expect(zuschlaegeFuer(sd, { von: "20:00", bis: "05:75", net: 540 }, datum, 20).sum).toBeGreaterThan(0);
  });
});
