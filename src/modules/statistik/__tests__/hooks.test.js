import { describe, expect, it } from "vitest";
import { kostenAusFuhrpark } from "../hooks.js";

describe("kostenAusFuhrpark", () => {
  it("projiziert Versicherungen und Kfz-Kosten in den Statistiker", () => {
    const kosten = kostenAusFuhrpark({
      fahrzeuge: [{ id: "fz-1", kennzeichen: "DA-AB 1000" }],
      kfzKosten: [{ id: "k-1", art: "reparatur", fahrzeugId: "fz-1", betrag: 200, datum: "2026-01-02" }],
      versicherungen: [{ id: "v-1", fahrzeugId: "fz-1", versicherungsnummer: "68-1", beitrag: 120, beitragBisJanuar: 360, bis: "2026-01-01" }],
    });

    expect(kosten).toHaveLength(2);
    expect(kosten.find((k) => k.quelle === "fuhrpark_versicherung")).toMatchObject({
      id: "fuhrpark:versicherung:v-1",
      betrag: 480,
      kategorie: "steuern",
      fahrzeugId: "fz-1",
      verteilungsregel: "pro_kopf_tag",
    });
  });

  it("vermeidet Doppelzählung bei bereits gebuchter Versicherung", () => {
    const kosten = kostenAusFuhrpark({
      kfzKosten: [{ id: "k-1", art: "versicherung", betrag: 99, quelleId: "v-1" }],
      versicherungen: [{ id: "v-1", beitrag: 99 }],
    });
    expect(kosten).toHaveLength(1);
    expect(kosten[0].quelle).toBe("fuhrpark_kosten");
  });
});
