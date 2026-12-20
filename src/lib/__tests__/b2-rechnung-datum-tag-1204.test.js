// ============================================================
//  M10-B2 (04.12) · CIRCUIT RECHNUNGEN — LE JOUR DE FACTURE N'EST PLUS LES DIX
//  PREMIERS CARACTÈRES D'UN HORODATAGE.
//
//  L'import (excel.js parseRegister, `dd`) range « Datum » comme
//  `toISOString()` : une date saisie en TEXTE (« 01.12.2026 », lue en local)
//  devient « 2026-11-30T23:00:00.000Z » à Berlin. `erloesBewegungen`
//  (statistik/wirtschaft.js, série Wirtschaft) et `margeRechnungAnwenden`
//  (geld.js, marge sur factures) prenaient `slice(0,10)` : la facture du 01.12
//  tombait le 30.11, et la créance de décembre sortait de la période.
//  Le banc doit passer sous TZ=UTC ET TZ=Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { it, expect } from "vitest";
import * as XLSX from "xlsx";
import { parseRegister, leseWorkbook } from "../excel.js";
import { margeRechnungAnwenden } from "../geld.js";
import { erloesBewegungen } from "../../modules/statistik/wirtschaft.js";

function geldAusRegister() {
  const aoa = [["Nummer", "Datum", "Kunde", "Baustelle", "Objekt", "Netto", "Brutto", "eingegangenes Brutto", "offen", "Status", "Leistungszeitraum"],
    ["26001", "01.12.2026", "InfraGo", "BAU-001", "A-100", 1000, 1190, 1190, 0, "bez.", "01.12.-03.12.2026"],
    ["26002", "01.12.2026", "InfraGo", "BAU-001", "A-100", 500, 595, 0, 500, "offen", ""]];
  const wb0 = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb0, XLSX.utils.aoa_to_sheet(aoa), "2026");
  const rows = parseRegister(leseWorkbook(XLSX.write(wb0, { type: "array", bookType: "xlsx" })));
  return { rechnungen: rows.map((r) => ({ ...r, anteile: { "BAU-001": 1 } })), forderungen: rows.filter((r) => r.offen > 0).map((r) => ({ ...r, anteile: { "BAU-001": 1 } })) };
}

it("erloesBewegungen : les mouvements de la facture du 01.12 sont datés du 01.12", () => {
  const bew = erloesBewegungen(geldAusRegister(), [], "BAU-001");
  expect(bew.length).toBe(3);
  expect([...new Set(bew.map((b) => b.datum))]).toEqual(["2026-12-01"]);
});

it("margeRechnungAnwenden : la créance du 01.12 compte dans décembre", () => {
  const res = margeRechnungAnwenden({ zeilen: [{ baustelle: "BAU-001", erloes: 0, kosten: 100 }], summe: null }, geldAusRegister(),
    { an: true, imZeitraum: (t) => t.slice(0, 7) === "2026-12" });
  expect(res.zeilen[0].fakturiert).toBe(500);
});

it("témoin · un jour « AAAA-MM-JJ » reste ce jour", () => {
  const geld = { rechnungen: [{ nr: "9", datum: "2026-12-01", netto: 10, eingNetto: 0, anteile: { B: 1 } }] };
  expect(erloesBewegungen(geld, [], "B").map((b) => b.datum)).toEqual(["2026-12-01"]);
});
