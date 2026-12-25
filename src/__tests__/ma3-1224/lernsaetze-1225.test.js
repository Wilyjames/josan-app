import { describe, it, expect } from "vitest"; import fs from "node:fs";
import { MA_GESTEN } from "../../modules/assistent/voll1224/ma.js";
// MA-3 (25.12.2026) — Die Lernsätze für den Leser von Wily : jedes Ziel gibt es in der App, jedes Feld steht wörtlich im Satz.
const lies = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url), "utf8"));
const D = lies("../../../scripts/wily-lernsaetze-1225/saetze-ma3.json"), K = lies("../../lib/assistent/wissen/fragen/katalog-wily-1224.json");
describe("Lernsätze 1225", () => {
  it("jedes Ziel gibt es", () => {
    const da = new Set([...K.themen, ...K.auftraege].map((t) => t.id)), gesten = new Set(MA_GESTEN.map((g) => g.id));
    expect(D.saetze.filter((s) => (s.ziel.startsWith("ma_") ? !gesten.has(s.ziel) : !da.has(s.ziel) && !(s.ziel in D.ziele))).map((s) => s.ziel)).toEqual([]);
    expect(D.saetze.filter((s) => s.ziel === "unklar" && !((s.oder || []).length > 1)).map((s) => s.satz)).toEqual([]);
  });
  it("jedes Feld steht im Satz, kein Satz doppelt", () => {
    expect(D.saetze.filter((s) => Object.values(s.felder).some((f) => ![f.gesagt].flat().every((g) => s.satz.toLowerCase().includes(g.toLowerCase())))).map((s) => s.satz)).toEqual([]);
    expect(new Set(D.saetze.map((s) => `${s.profil}|${s.satz}`)).size).toBe(D.saetze.length); expect(D.saetze.length).toBeGreaterThan(480);
  });
});
