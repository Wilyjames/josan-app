// 23.12.2026 : dreißig Quellen gingen zugleich hinaus und kamen erst nach vier Wegen nacheinander. Zwei Türen zugleich ; verborgene Zeilen bleiben beim Namen bekannt.
import { afterEach, describe, expect, it } from "vitest";
import { eigenGedaechtnis } from "../kvEigen.js";
import { MERK, gemerkteTeile, nebeneinander } from "../leseStufen1223.js";

const lager = () => { const m = new Map(); return { m, getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const sofort = (f) => f();
afterEach(() => { try { localStorage.removeItem(MERK); } catch { /* node */ } });

describe("zwei Türen zugleich", () => {
  const bau = (an) => { const rufe = []; const s = { getViele: (k) => new Promise((ok) => { rufe.push([...k]); setTimeout(() => ok(Object.fromEntries(k.map((x) => [x, { value: x }]))), 5); }) }; nebeneinander(s, (l) => l.filter((k) => k.startsWith("t:")), { an: () => an }); return { s, rufe }; };
  it("AN: beide Gruppen sind unterwegs, bevor eine antwortet ; jede Taste kommt an", async () => {
    const { s, rufe } = bau(true), p = s.getViele(["t:1", "a", "t:2", "b"]); await Promise.resolve(); expect(rufe).toEqual([["t:1", "t:2"], ["a", "b"]]); expect(Object.keys(await p).sort()).toEqual(["a", "b", "t:1", "t:2"]);
  });
  it("AUS, oder nur eine Tür: genau der Aufruf von bisher", async () => {
    const a = bau(false); await a.s.getViele(["t:1", "a"]); expect(a.rufe).toEqual([["t:1", "a"]]); const b = bau(true); await b.s.getViele(["a", "b"]); expect(b.rufe).toEqual([["a", "b"]]);
  });
  it("fällt eine Gruppe, fällt die Lesung : der Rufer liest einzeln, wie bisher", async () => {
    const s = { getViele: async (k) => { if (k.includes("a")) throw new Error("weg"); return {}; } }; nebeneinander(s, () => ["t:1"], { an: () => true }); await expect(s.getViele(["t:1", "a"])).rejects.toThrow("weg");
  });
});

describe("welche Zeilen verborgen sind", () => {
  const neu = (l, an = true) => { const roh = eigenGedaechtnis(), g = gemerkteTeile(roh, { an: () => an, speicher: () => l, spaeter: sofort }); return { roh, g }; };
  it("beim nächsten Öffnen bekannt : der eigene Teil geht mit der Zeile hinaus, nicht danach", () => {
    const l = lager(), a = neu(l); a.g.fuer("k1"); a.g.merken("k1", "state:fuelreq", { value: "x", version: 1 }); a.g.leerMerken("k1", "state:notation"); a.g.sichtbarMerken("k1", "state:ln");
    const b = neu(l); b.g.fuer("k1"); expect(["state:fuelreq", "state:notation"].map((k) => [b.g.leer("k1", k), b.g.verborgen("k1", k)])).toEqual([[true, true], [true, true]]); expect(b.g.sichtbar("k1", "state:ln")).toBe(true); expect(b.g.hat("k1", "state:fuelreq")).toBe(false);
    expect(l.m.get(MERK)).not.toContain('"x"');
  });
  it("die Zeile ist inzwischen lesbar : der Name fällt weg", () => {
    const l = lager(), a = neu(l); a.g.merken("k1", "state:fuelreq", { value: "x", version: 1 }); a.g.vergessen("k1", "state:fuelreq"); const b = neu(l); b.g.fuer("k1"); expect(b.g.leer("k1", "state:fuelreq")).toBe(false);
  });
  it("ein anderes Konto erbt nichts ; AUS wird nichts gemerkt und nichts gelesen", () => {
    const l = lager(), a = neu(l); a.g.merken("k1", "state:fuelreq", { value: "x", version: 1 }); const b = neu(l); b.g.fuer("k2"); expect(b.g.leer("k2", "state:fuelreq")).toBe(false);
    const c = neu(l, false); c.g.fuer("k1"); expect(c.g.leer("k1", "state:fuelreq")).toBe(false); const l2 = lager(), d = neu(l2, false); d.g.merken("k1", "state:fuelreq", { value: "x", version: 1 }); expect(l2.m.size).toBe(0);
  });
  it("kaputt gespeichert : wie leer", () => { const l = lager(); l.m.set(MERK, "{"); const a = neu(l); expect(() => a.g.fuer("k1")).not.toThrow(); });
});
