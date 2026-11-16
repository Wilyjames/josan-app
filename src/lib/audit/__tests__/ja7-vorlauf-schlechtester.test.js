// JA7 (12.11.2026) — « vorlauf » : le pire cas est le PLUS PETIT nombre de jours
// (négatif = risque vu après son échéance). Avant : `schlechtester` rendait le plus grand.
import { describe, it, expect } from "vitest";
import { auditKennzahlen } from "../kennzahlen.js";

const mess = (k, schluessel) => k.messungen.find((m) => m.schluessel === schluessel);

describe("JA7 · vorlauf.schlechtester = le cas vu le plus tard", () => {
  const quellen = {
    risiken: [
      { erkanntAm: "2026-11-10", faellig: "2026-11-07" },
      { erkanntAm: "2026-11-01", faellig: "2026-11-20" },
    ],
    lnAnnahmen: [],
  };
  it("rend -3 (vu 3 jours trop tard), pas 19", () => {
    const k = auditKennzahlen({ quellen, jetzt: "2026-11-12" });
    const v = mess(k, "vorlauf");
    expect(v.population.gemessen).toBe(2);
    expect(v.schlechtester).toBe(-3);
  });
  it("une durée garde son pire cas en haut (le plus long)", () => {
    const k = auditKennzahlen({ quellen: { paketLaeufe: [{ begonnenAm: "2026-11-01", fertigAm: "2026-11-03" }, { begonnenAm: "2026-11-01", fertigAm: "2026-11-11" }] }, jetzt: "2026-11-12" });
    const p = mess(k, "paket_dauer");
    expect(p.population.gemessen).toBe(2);
    expect(p.schlechtester).toBe(10);
  });
});
