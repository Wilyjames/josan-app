// S1 · 24.12.2026 — eine Telefonnummer in einer Antwort von Wily lässt sich antippen ; nichts anderes wird zum Verweis. Erfundene Nummern.
import { describe, it, expect } from "vitest";
import { mitTelefon } from "../telefonLink.jsx";

const nummern = (t) => { const r = mitTelefon(t); return Array.isArray(r) ? r.filter((x) => typeof x !== "string").map((a) => [a.props.children, a.props.href]) : []; };
const wort = (t) => { const r = mitTelefon(t); return Array.isArray(r) ? r.map((x) => (typeof x === "string" ? x : x.props.children)).join("") : r; };

describe("Telefonnummer in einer Antwort", () => {
  it("wird zum Verweis tel:, der Text bleibt Buchstabe für Buchstabe", () => {
    for (const [t, soll] of [["Dario Beispiel: 0151 0000001", [["0151 0000001", "tel:01510000001"]]], ["Büro: +49 30 0000002, mobil 0170/0000003.", [["+49 30 0000002", "tel:+49300000002"], ["0170/0000003", "tel:01700000003"]]], ["030-000 000 4 (Zentrale)", [["030-000 000 4", "tel:0300000004"]]]]) { expect(nummern(t)).toEqual(soll); expect(wort(t)).toBe(t); }
  });
  it("Datum, Uhrzeit, Betrag, Postleitzahl, Plannummer und Zähler bleiben Text", () => {
    for (const t of ["Do., 24.12.2026, 07:00 – 15:00", "zusammen 1.050,00 €", "01067 Dresden", "Sicherungsplan UB1-26-00077, Strecke 9999", "0 von 2 Schichten", "KW 52 (21.12.2026 bis 27.12.2026)", "A-9001, 8 Punkte, 150 SA", "0,50 € je Kilometer", ""]) expect(mitTelefon(t)).toBe(t);
    expect(mitTelefon(null)).toBe(null);
  });
  it("kein Muster mit Rückschau (ältere iPhones)", async () => { const fs = await import("node:fs"); expect(fs.readFileSync(new URL("../telefonLink.jsx", import.meta.url), "utf8")).not.toMatch(/\(\?<[=!]/); });
});
