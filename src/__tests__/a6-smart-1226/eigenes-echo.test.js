// A6 · 26.12.2026 — die App hört ihre eigene Schreibung, auch wenn der Server schweigt.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ECHO_MS, eigenesEcho } from "../../lib/eigenesEcho1226.js";
const welt = (o = {}) => {
  let nr = 0, h = null; const uhr = new Map(), ruf = [], netz = {}, W = { an: true, netz: true, ab: false };
  const E = eigenesEcho((k) => ruf.push(k), { hoeren: (f) => { h = f; return () => { W.ab = true; }; }, an: () => W.an, online: () => W.netz, planen: (f, ms) => { uhr.set(++nr, [f, ms]); return nr; }, abbrechen: (t) => uhr.delete(t), fenster: { addEventListener: (t, f) => { netz[t] = f; }, removeEventListener: (t) => { delete netz[t]; } }, ...o });
  return { E, W, ruf, uhr, netz, schreibt: (k) => h(k), zeit: () => { const l = [...uhr.values()]; uhr.clear(); for (const [f] of l) f(); } };
};
describe("eigenes Echo", () => {
  it("der Server schweigt : ein Signal nach 2,5 s, auch nach drei Schreibungen nur eines", () => { const w = welt(); w.schreibt("state:x"); w.schreibt("state:x"); w.schreibt("state:x"); expect([...w.uhr.values()].map(([, ms]) => ms)).toEqual([ECHO_MS]); expect(w.ruf).toEqual([]); w.zeit(); expect(w.ruf).toEqual(["state:x"]); });
  it("der Server meldet sich : nichts dazu ; ein anderer Schlüssel wartet weiter", () => { const w = welt(); w.schreibt("state:x"); w.schreibt("state:y"); w.E.da("state:x"); w.zeit(); expect(w.ruf).toEqual(["state:y"]); });
  it("ohne Netz erst, wenn es zurück ist", () => { const w = welt(); w.W.netz = false; w.schreibt("state:x"); w.zeit(); expect(w.ruf).toEqual([]); w.W.netz = true; w.netz.online(); expect(w.ruf).toEqual(["state:x"]); });
  it("Schlüssel aus : nichts ; Ende : keine Uhr, kein Hörer", () => { const w = welt(); w.W.an = false; w.schreibt("state:x"); expect(w.uhr.size).toBe(0); w.W.an = true; w.schreibt("state:x"); w.E.stop(); expect(w.uhr.size).toBe(0); expect(w.W.ab).toBe(true); expect(w.netz.online).toBe(undefined); });
  it("supabase.js lädt es wirklich : der Import steht nicht hinter einem Kommentar", () => { const z = readFileSync("src/supabase.js", "utf8").split("\n").find((x) => x.includes("eigenesEcho1226.js\"")); expect(z.slice(0, z.indexOf("eigenesEcho1226.js")).replace(/\/\*.*?\*\//g, "")).not.toMatch(/\/\/|\/\*/); });
});
