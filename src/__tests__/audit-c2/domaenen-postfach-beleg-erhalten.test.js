// AUDIT C2 (30.11) — Domänen-Postfach (postfach:domaenen = an) : une Anfrage « beleg_erhalten » (le MA a déposé son
// Tankbeleg, il attend la Prüfung) sort « erledigt ». Prod (agrégat, 30.11) : 4 Anfragen beleg_erhalten, leur Beleg
// « eingereicht » — 4 Belege à prüfen affichés comme réglés.
import { describe, it, expect } from "vitest";
import { kraftstoffEintraege } from "../../modules/postfachDomaenen/quellen.js";

describe("Domänen-Postfach Kraftstoff : un Beleg déposé attend la Prüfung", () => {
  it("Anfrage beleg_erhalten + Beleg eingereicht → une entrée Beleg à prüfen, pas « erledigt »", () => {
    const a = { id: "a1", name: "MA", status: "beleg_erhalten", betragVorschlag: 40, betragFreigegeben: 40,
      createdAt: "2026-11-27T08:00:00Z", transaktion: { id: "t1" },
      beleg: { id: "b1", status: "eingereicht", belegBetrag: 39.5, createdAt: "2026-11-28T08:00:00Z", dateiId: "d1" } };
    const [e] = kraftstoffEintraege({ anfragen: [a] });
    expect(e.stand).not.toBe("erledigt");
    expect(e.art).toBe("beleg");
  });
});
