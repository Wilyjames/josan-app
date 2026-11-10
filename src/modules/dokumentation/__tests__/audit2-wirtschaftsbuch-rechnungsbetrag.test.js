// ============================================================
//  audit2 métier (10.11.2026) · D4 — LE WIRTSCHAFTSBUCH MONTRE LE MONTANT
//  DES RECHNUNGEN IMPORTÉES.
//
//  Le tableau « Rechnungen » lisait `r.betrag`. Une ligne du Rechnungsausgang
//  importé (lib/excel.js) porte `netto`, `brutto`, `eingNetto` — jamais
//  `betrag` : la colonne « Betrag » sortait « — » pour chaque facture, dans
//  le livre qui documente justement les recettes.
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { wirtschaftsbuch } from "../buecher/statistik.js";

const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const zeileImport = (nr, netto) => ({ nr, anr: "A-100", von: "2026-11-02T00:00:00.000Z", bis: "2026-11-08T00:00:00.000Z",
  netto, brutto: Math.round(netto * 119) / 100, eingB: 0, eingNetto: 0, offen: netto, status: "offen",
  kunde: "Kunde Muster", baustelle: "BS-Probe", datum: "2026-11-09T00:00:00.000Z", faellig: null, jahr: 2026, blatt: "2026" });

describe("audit2 D4 — Wirtschaftsbuch · Rechnungen", () => {
  it("① une ligne importée (netto) montre son montant ; une saisie avec `betrag` garde le sien", () => {
    const welt = { rent: { zeilen: [], summe: {} }, kostenListe: [], eigeneKosten: [], entscheidungen: [], regeln: {},
      rechnungen: [zeileImport("RE-1001", 12450.5), { nr: "RE-1002", betrag: 800, kunde: "Kunde Muster", baustelle: "BS-Probe", datum: "2026-11-10", status: "bez." }] };
    const { buch } = wirtschaftsbuch(welt, { spanne: NOV, jetzt: new Date("2026-11-20T10:00:00") });
    const t = buch.objekte.find((o) => o.art === "rechnungen").bloecke[0];
    const sp = (n) => t.kopf.indexOf(n);
    expect(t.zeilen.map((z) => [z[sp("Nummer")], z[sp("Betrag")]])).toEqual([["RE-1001", "12.450,50 €"], ["RE-1002", "800,00 €"]]);
    expect(buch.warnungen.join(" | ")).not.toMatch(/Betrag/);
  });
});
