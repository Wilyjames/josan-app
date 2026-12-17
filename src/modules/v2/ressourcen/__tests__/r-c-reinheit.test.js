// V2 · R-C — banc de pureté, sur l'aide de R-A (kern/__tests__/reinheit.js) : en suivant TOUS les imports (statiques
// et dynamiques) de chaque fichier du lot, rien n'atteint supabase, le réseau, un paquet externe, ni la paie
// (lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/**, AbwesenheitenView) ni woche.js (qui charge la paie, constat R-B).
import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { join, relative, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const LOT = join(HIER, "..");
const WURZEL = join(LOT, "../../../..");
const dateien = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory()
  ? (e.name === "__tests__" ? [] : dateien(join(d, e.name))) : (/\.js$/.test(e.name) ? [join(d, e.name)] : [])));
const VERBOTEN = [
  /(^|\/)lohn[^/]*\.js$/i, /lohnsaetze/i, /^src\/lib\/lohn/i, /^src\/modules\/lohn\//i, /AbwesenheitenView/,
  /(^|\/)woche\.js$/, /(^|\/)supabase\.js$/,
];

describe("R-C · pureté de tout le lot (moteurs ET lecteurs)", () => {
  const liste = dateien(LOT);
  it("le lot a des fichiers à vérifier", () => { expect(liste.length).toBeGreaterThanOrEqual(12); });
  for (const f of liste) {
    it(relative(LOT, f), () => {
      const r = reinheit(f);
      expect(r.verboten).toEqual([]);
      const erreicht = r.dateien.map((x) => relative(WURZEL, x)).filter((x) => VERBOTEN.some((re) => re.test(x)));
      expect(erreicht).toEqual([]);
    });
  }
});
