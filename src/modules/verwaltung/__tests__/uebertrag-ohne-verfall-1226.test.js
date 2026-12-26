// Der Übertrag in der App des Mitarbeiters sagt dasselbe wie die Verwaltung (Z4, 26.12.2026) : ohne Hinweis verfällt nichts.
import fs from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { uebertragOhneVerfall } from "../urlaubMaAnzeige.js";
afterEach(() => _readFromFuerBank({}));
const K = { jahr: 2027, uebertrag: 5 }, FEB = new Date("2027-02-01T09:00:00+01:00"), MAI = new Date("2027-05-03T09:00:00+02:00"), an = () => _readFromFuerBank({ "urlaub:jahreswechsel_18h": "an" });
describe("uebertragOhneVerfall", () => {
  it("ohne Hinweis : er bleibt, im Februar wie im Mai", () => { an(); expect(uebertragOhneVerfall(K, FEB)).toBe(true); expect(uebertragOhneVerfall(K, MAI)).toBe(true); });
  it("mit Hinweis vor dem 01.04. : er verfällt", () => { an(); expect(uebertragOhneVerfall({ ...K, uebertragHinweise: { 2027: "2027-01-15" } }, FEB)).toBe(false); });
  it("kein Übertrag, oder Schlüssel aus : der Satz von bisher", () => { an(); expect(uebertragOhneVerfall({ jahr: 2027, uebertrag: 0 }, FEB)).toBe(false); _readFromFuerBank({}); expect(uebertragOhneVerfall(K, FEB)).toBe(false); });
  it("beide Stellen des Schirms fragen danach", () => { const t = fs.readFileSync("src/modules/maDesign2/stunden/Stunden.jsx", "utf8"); expect(t.split("uebBleibt ?").length - 1).toBe(3); });
});
