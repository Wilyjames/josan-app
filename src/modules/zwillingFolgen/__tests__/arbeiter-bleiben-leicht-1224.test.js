// 24.12.2026 (Z3) : ein Worker, der nur rechnet, erreicht weder das Magasin noch einen anderen Worker. Ein einziger Import (schichtKern → nurIch1219 →
// stilleBetten → repository) hatte die ganze App in jeden Worker gebracht, dazu einen Kreis zwischen zwei Workern : die App ließ sich nicht mehr bauen.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ERSATZ } from "../../../../scripts/lib/worker-ohne-netz.mjs";

const finden = (f) => [f, `${f}.js`, `${f}.jsx`, `${f}/index.js`].find((x) => fs.existsSync(x) && fs.statSync(x).isFile()) || null;
function erreicht(start) {
  const da = new Set([start]), offen = [start];
  while (offen.length) {
    const f = offen.shift(); if (!/\.jsx?$/.test(f)) continue;
    const s = fs.readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
    for (const m of s.matchAll(/(?:from\s*|import\s*\(?\s*|new URL\(\s*)(["'])(\.[^"']+)\1/g)) {
      const z = finden(path.join(path.dirname(f), m[2])); if (!z || da.has(z) || Object.hasOwn(ERSATZ, path.relative("src", z))) continue;
      da.add(z); offen.push(z);
    }
  }
  return da;
}
describe("die rechnenden Worker bleiben leicht", () => {
  for (const w of ["zwillingFolgen/folgen.worker.js", "planspielFassung/direkt/szenen.worker.js", "zwillingNacht/probe.worker.js", "einsatzsteuerung/besterPlan/rechnen.worker.js", "zwillingNeu/entscheidung/wegeWorker.js", "v2/anschluss/laufWorker.js"]) {
    it(w, () => {
      const da = [...erreicht(`src/modules/${w}`)];
      expect(da.filter((f) => /\/repository\.js$|lib\/storage\.js$/.test(f))).toEqual([]);
      expect(da.filter((f) => f !== `src/modules/${w}` && /worker\.js$/i.test(f))).toEqual([]);
      expect(da.length).toBeLessThan(400);
    });
  }
});
