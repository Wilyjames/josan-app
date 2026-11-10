// Audit métier 10.11.2026 · tank-fuhrpark M2 — « Ausgabe · Rückgabe » montrait le montant LIBÉRÉ (30,00 €) au lieu du
// TICKET (32,50 €) : la ligne lisait `beleg.betrag`, un champ qui n'existe pas (le Beleg porte `belegBetrag`).
// ROUGE sur b3166c1009, VERT après. Le tiroir « Neu von Mitarbeitern » montre aussi le montant du ticket.
import { describe, it, expect } from "vitest";
import { kraftstoffAusgabeRueckgabe } from "../ausgabeRueckgabe.js";
import { euro } from "../../../lib/format.js";

const bs = (b, datum) => ({ schichtInfo: { baustelle: b, datum }, besonderheit: false, createdAt: `${datum}T08:00:00Z` });
// La forme réelle d'un Beleg déposé (repository.js, belegEinreichen) : belegBetrag, betragGesendet, betragAusgezahlt.
const ANFRAGEN = [
  { id: "t", status: "ausgezahlt", name: "Timon", betragFreigegeben: 30, transaktion: { betrag: 30, gesendetAm: "2026-11-03T09:00:00Z" },
    beleg: { status: "eingereicht", createdAt: "2026-11-04T10:00:00Z", belegBetrag: 32.5, betragGesendet: 30, betragAusgezahlt: 30 }, ...bs("Mannheim Rbf", "2026-11-03") },
  { id: "f", status: "abgeschlossen", name: "Fabian", betragFreigegeben: 27, transaktion: { betrag: 27, gesendetAm: "2026-11-02T09:00:00Z" },
    beleg: { status: "geprueft", createdAt: "2026-11-03T10:00:00Z", belegBetrag: 26.9, betragGesendet: 27, betragAusgezahlt: 27 }, ...bs("Bf Landau", "2026-11-02") },
];
const L = kraftstoffAusgabeRueckgabe(ANFRAGEN);

describe("audit 10.11 tank M2 — la Rückgabe montre le ticket, pas l'argent libéré", () => {
  it("Rückgabe : 32,50 € (ticket) et non 30,00 € ; 26,90 € et non 27,00 €", () => {
    const m = Object.fromEntries(L.rueckgabe.map((e) => [e.anfrage.id, e.meta[0]]));
    expect(m).toEqual({ t: euro(32.5), f: euro(26.9) });
  });
  it("Neu von Mitarbeitern : le Beleg à prüfen porte son montant", () => {
    const mb = L.maAnfragen.find((e) => e.id === "mb:t");
    expect(mb.meta).toEqual([euro(32.5), "Tankbeleg eingereicht"]);
  });
  it("la Ausgabe garde le montant libéré", () => {
    expect(L.ausgabe.find((e) => e.anfrage.id === "t").meta[0]).toBe(euro(30));
  });
});
