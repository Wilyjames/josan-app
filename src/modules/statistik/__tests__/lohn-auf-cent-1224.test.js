// Z4 · 24.12.2026 — statistik:lohn_auf_cent_1224 : die Baustellen zusammen = der Lohn je Person, auf den Cent. Erfunden, von Hand gerechnet.
import { describe, it, expect } from "vitest";
import { aufteilen, linienInCent } from "../lohnAufCent1224.js";
const zeile = (o) => ({ _lohnLinien: new Map(Object.entries(o)) });
const summe = (m, k) => [...m.values()].reduce((s, x) => s + (x.get(k) || 0), 0);

describe("Lohn je Baustelle auf den Cent", () => {
  it("56,25 € auf zwei Baustellen : 28,13 + 28,12, nicht zweimal 28,13", () => {
    const a = zeile({ "2027-01|8106": 28.125 }), b = zeile({ "2027-01|8106": 28.125 });
    const c = linienInCent([a, b], new Map([["2027-01|8106", new Map([["hugo", 56.25]])]])); expect([c.get(a).get("2027-01|8106"), c.get(b).get("2027-01|8106")]).toEqual([2813, 2812]);
  });
  it("gerundet wird je Person : zweimal 0,125 € sind im Lohn 0,13 + 0,13 = 0,26 €, nicht 0,25 €", () => {
    const a = zeile({ k: 0.25 }), c = linienInCent([a], new Map([["k", new Map([["x", 0.125], ["y", 0.125]])]])); expect(c.get(a).get("k")).toBe(26);
  });
  it("drei Drittel von 100 € und ein Abzug : die Summe stimmt immer", () => {
    expect(aufteilen([100 / 3, 100 / 3, 100 / 3], 10000)).toEqual([3334, 3333, 3333]); expect(aufteilen([-10.005, -10.005], -2001).reduce((s, x) => s + x, 0)).toBe(-2001); expect(aufteilen([], 0)).toEqual([]);
  });
  it("glatte Beträge bleiben, was sie waren, auch mit Rechenrest", () => {
    const a = zeile({ k: 1200 }), b = zeile({ k: 0.1 + 0.2 }), c = linienInCent([a, b], new Map([["k", new Map([["x", 1200], ["y", 0.3]])]])); expect(summe(c, "k")).toBe(120030); expect([c.get(a).get("k"), c.get(b).get("k")]).toEqual([120000, 30]);
  });
});
