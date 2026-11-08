// R34 (27.10.2026) · Das Nachweis-Paket-PDF schrieb den Zeitraum als rohes ISO
// („2026-10-01 bis 2026-10-31“), während „Erstellt am“ daneben deutsch stand.
import { describe, it, expect } from "vitest";
import { zeitraumText, nachweisPaketDokument } from "../nachweisPaketDokument.js";

describe("R34 · Zeitraum im Nachweis-Paket deutsch", () => {
  it("Tage als TT.MM.JJJJ, offene Grenze bleibt „offen“", () => {
    expect(zeitraumText({ von: "2026-10-01", bis: "2026-10-31" })).toBe("01.10.2026 bis 31.10.2026");
    expect(zeitraumText({ von: "2026-10-01", bis: null })).toBe("01.10.2026 bis offen");
    expect(zeitraumText(null)).toBe("ohne Zeitraum-Eingrenzung");
  });
  it("Untertitel und Absatz des Dokuments tragen das deutsche Datum", () => {
    const d = nachweisPaketDokument({ stueckliste: [], luecken: [], ziel: { art: "akte", id: "A1", bezeichnung: "Mühlheim Süd" },
      zeitraum: { von: "2026-10-01", bis: "2026-10-31" }, erstelltAm: "2026-10-27T10:00:00Z" });
    expect(d.untertitel).toBe("Mühlheim Süd (akte) · 01.10.2026 bis 31.10.2026");
    expect(JSON.stringify(d.bloecke)).toContain("Zeitraum: 01.10.2026 bis 31.10.2026.");
    expect(JSON.stringify(d.bloecke)).not.toContain("2026-10-01");
  });
});
