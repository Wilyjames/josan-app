// Der Worker der drei Pläne darf weder die Datenbank noch einen anderen Worker mitziehen: Vite baut sonst nicht (Kreis der Worker, 24.12.2026).
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import path from "node:path";
import { lehreMeine, lehrenMarkiert } from "../../../lib/erfahrung/lehreKonto1224.js";
import { lehreFuerVorschlag } from "../../../lib/erfahrung/lehreWirkt1224.js";

const RE = /(?:^|[;\s}])(?:import|export)\s*\(?\s*(?:[\w*{}\s,$]+?\s*from\s*)?["'](\.{1,2}\/[^"']+)["']/g;
const erreicht = (start) => {
  const da = new Set([path.resolve(start)]), q = [...da];
  while (q.length) { const a = q.shift(); if (!/\.(jsx?|mjs)$/.test(a) || !fs.existsSync(a)) continue; const t = fs.readFileSync(a, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""); for (const m of t.matchAll(RE)) { const p = path.resolve(path.dirname(a), m[1]); if (!da.has(p)) { da.add(p); q.push(p); } } }
  return da;
};
describe("Worker der drei Pläne", () => {
  it("zieht weder die Datenbank noch den Worker der Stadt mit", () => {
    const da = erreicht("src/modules/zielPlan1224/dreiPlaene.worker.js");
    expect(da.size).toBeGreaterThan(20);
    for (const f of ["src/supabase.js", "src/modules/planspielFassung/host/arbeiter.js"]) expect(da.has(path.resolve(f)), f).toBe(false);
  });
  it("« Laut deiner Lehre » bleibt auch ohne Anmeldung im Worker", () => {
    expect(lehreMeine({ autorKonto: "x" })).toBe(false);
    expect(lehreMeine({ autorKonto: "x", eigen: true })).toBe(true);
    expect(lehrenMarkiert(null)).toBe(null);
    expect(lehrenMarkiert([{ id: "1", autorKonto: "x" }])[0].eigen).toBe(false);
    expect(typeof lehreFuerVorschlag).toBe("function");
  });
});
