import { describe, it, expect } from "vitest";
import { modell } from "../chefin.js";
import { vertrag, leer, ein } from "./_w3Pruefen.js";
describe("Geschäftsführung : was wartet auf meine Entscheidung?", () => {
  it("sources absentes", () => leer(modell, ["Nachträge", "Anträge", "Abwesenheiten", "Rechnungsausgang", "Kosten und Ergebnis der Baustellen", "Projekte mit Vertrag und Ergebnis", "Abweichungen", "Einweisungen", "Schulungen", "Unfälle", "Audit-Mappen", "Signale"]));
  it("seulement ce qui demande une main, les objets des domaines tels quels", () => {
    const m = vertrag(modell(ein({ antraege: [{ id: "a", typ: "Tausch", status: "pruefung", mitarbeiterId: "m1", createdAt: "2026-12-21" }, { id: "b", typ: "Tausch", status: "umgesetzt", mitarbeiterId: "m1" }], abwesenheiten: [],
      rechnreg: { rows: [{ nr: "R1", offen: 10, faellig: "2026-12-01", brutto: 10, datum: "2026-11-01" }, { nr: "R2", offen: 10, faellig: "2026-12-30", brutto: 10, datum: "2026-12-01" }] }, ergebnisse: [], wirtschaft: [], abweichungen: [], schulungen: [], unfaelle: [], auditmappen: [],
      einweisungen: [{ id: "e", baustelle: "Probebaustelle Nord", datum: "2026-12-22", status: "zu_tun" }, { id: "f", baustelle: "Probebaustelle Nord", datum: "2026-12-24", status: "zu_tun" }],
      nachtraege: [{ id: "n", projektId: "p", status: "eingereicht", betrag: 5, betreff: "x" }, { id: "o", projektId: "p", status: "erfasst" }], meldungen: [{ id: "s", typ: "fz_panne", an: "dispo:fuhrpark", created_at: "2026-12-21T08:00:00Z" }] })));
    expect(m.objekte.map((o) => [o.id, o.stufe])).toEqual([["signal:s", "signal"], ["rechnung:R1", "geld"], ["einweisung:e", "qualitaet"], ["antrag:a", "entscheidung"], ["nachtrag:n", "entscheidung"]]);
    expect(m.nichtGelesen).toEqual([]);
  });
});
