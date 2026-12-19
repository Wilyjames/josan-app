// V2 · C2-RELECTURE (F29, 19.12.2026) — bug confirmé dans modell/ebenen.js `dokumentBedingt` (concept 5.1, clé
// concept:v2_modell_ebenen_1219) : « valable jusqu'à 24:00 Berlin » était calculé comme 00:00 + 24 Std. ; faux les jours
// de changement d'heure (23 Std. le 29.03.2026, 25 Std. le 25.10.2026). Données fictives. À lancer en UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { dokumentBedingt } from "../ebenen.js";
import { berlinMinuten } from "../../kern/zeit.js";

describe("concept 5.1 · relecture — Dokument gültig bis 24:00 Berlin, auch am Tag der Zeitumstellung", () => {
  it("25.10.2026 (25 Std.) : Schicht bis 23:30 Berlin am Ablauftag → noch gültig", () => {
    const schicht = { von: berlinMinuten("2026-10-25", "18:00"), bis: berlinMinuten("2026-10-25", "23:30") };
    expect(dokumentBedingt({ gueltigBis: "2026-10-25" }, schicht).stand).toBe("gueltig");
  });
  it("29.03.2026 (23 Std.) : Schicht bis 00:30 Berlin am Folgetag → bedingt", () => {
    const schicht = { von: berlinMinuten("2026-03-29", "20:00"), bis: berlinMinuten("2026-03-30", "00:30") };
    expect(dokumentBedingt({ gueltigBis: "2026-03-29" }, schicht).stand).toBe("bedingt");
  });
  it("gewöhnlicher Tag : Grenze genau 24:00 Berlin (unverändert)", () => {
    const bis = berlinMinuten("2026-12-15", "00:00");
    expect(dokumentBedingt({ gueltigBis: "2026-12-14" }, { von: bis - 60, bis }).stand).toBe("gueltig");
    expect(dokumentBedingt({ gueltigBis: "2026-12-14" }, { von: bis - 60, bis: bis + 1 }).stand).toBe("bedingt");
  });
});
