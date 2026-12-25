// JUMEAU-3 (25.12.2026) : une facture dont l'encaissement ne colle pas ne disparaît plus de la ville comme « bezahlt ». Données inventées.
import { describe, expect, it } from "vitest";
import { modell, zahlungHinweise } from "../lesen/innen/modell1222/domaenen/finanzen.js";
const zeile = (x) => ({ nr: "T-1", netto: 100, brutto: 119, eingB: 119, eingNetto: 100, offen: 0, status: "bez.", baustelle: "Probe", datum: "2025-01-10T00:00:00.000Z", faellig: "2025-02-10T00:00:00.000Z", blatt: "2025", ...x });
const satz = (...rows) => [...zahlungHinweise({ rows }).values()].flat();
describe("Zahlung prüfen", () => {
  it("dit ce qui est écrit : deux fois payée, trop payée, stornée mais payée", () => {
    expect(satz(zeile(), zeile({ blatt: "2026" }))).toEqual(["Steht zweimal als bezahlt im Rechnungsausgang (Blatt 2025 und 2026)"]);
    expect(satz(zeile({ eingB: 238 }))[0]).toMatch(/^238,00.€ eingegangen, berechnet waren 119,00.€$/u);
    expect(satz(zeile({ status: "Storniert" }))[0]).toMatch(/^Storniert, aber 119,00.€ eingegangen$/u);
  });
  it("se tait quand tout colle, sans montant et pour un avoir", () => { expect(satz(zeile())).toEqual([]); expect(satz(zeile({ eingB: 0, offen: 119, status: "offen" }))).toEqual([]); expect(satz(zeile({ brutto: null }))).toEqual([]); expect(satz(zeile({ status: "Gutschrift", netto: -100, brutto: -119, eingB: 20 }))).toEqual([]); expect(satz()).toEqual([]); });
  it("dans la ville la facture reste ouverte, même vieille, avec qui est dran", () => { const m = modell({ gelesen: { rechnreg: { rows: [zeile({ eingB: 238 }), zeile({ nr: "T-2" })] } }, heute: "2026-12-25" }), l = JSON.stringify(m); expect(l).toContain("rechnung:T-1"); expect(l).toContain("Zahlung prüfen"); expect(l).not.toContain("rechnung:T-2"); });
});
