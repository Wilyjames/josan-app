// REV-LN 1111 · D2 — TRANCHÉ (délégation de le propriétaire du 10.11 ; aucun montant
// touché : seule la file d'affichage change) : un Kasten à DEUX A-Nummern sans
// AUCUNE facture au registre était compté « zu bestätigen » (file manuelle
// « mehrere Auftragsnummern ») au lieu de « ohne Rechnung ». Données inventées.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
import { rechnungAbgleich } from "../../modules/ln/rechnung.js";

function woche() {
  const b = emptyBlock();
  b.titles[0] = "BÜ Zwei"; b.titles[1] = "BÜ Zwei";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-1", status: "Erfolgreich" };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2", status: "Erfolgreich" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}
const row = (o) => ({ nr: "", anr: "", netto: 1000, brutto: 1190, eingB: 1190, eingNetto: 1000, offen: 0, status: "bez.", kunde: "InfraGo", baustelle: "", ...o });

describe("D2 · deux A-Nummern, aucune facture", () => {
  it("registre sans ligne pour ce Kasten → « offen » (ohne Rechnung)", () => {
    const r = rechnungAbgleich(woche(), { stand: "x", rows: [row({ nr: "9", anr: "A-77", baustelle: "Anderswo" })] }, {});
    const e = r.eintraege.find((x) => x.title === "BÜ Zwei");
    expect(e.anrs.sort()).toEqual(["A-1", "A-2"]);
    expect(e.klasse).toBe("offen");
  });
  it("témoin : deux factures candidates → toujours la file manuelle", () => {
    const r = rechnungAbgleich(woche(), { stand: "x", rows: [row({ nr: "1", anr: "A-1" }), row({ nr: "2", anr: "A-2" })] }, {});
    const e = r.eintraege.find((x) => x.title === "BÜ Zwei");
    expect(e.klasse).toBe("manuell");
  });
  it("témoin : une seule candidate → Vorschlag", () => {
    const r = rechnungAbgleich(woche(), { stand: "x", rows: [row({ nr: "1", anr: "A-1" })] }, {});
    expect(r.eintraege.find((x) => x.title === "BÜ Zwei").klasse).toBe("vorschlag");
  });
});
