// Décision REPRISE (16.12) : aucun fichier de v2/personal n'atteint la paie, même transitivement ; le moteur pur
// (motor, fragen, index hors carte) ne sort pas de v2/. S'appuie sur l'aide de R-A (kern/__tests__/reinheit.js).
import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const hier = dirname(fileURLToPath(import.meta.url));
const lot = join(hier, "..");
const quellen = [...readdirSync(lot).filter((f) => f.endsWith(".js")).map((f) => join(lot, f)), ...readdirSync(join(lot, "lesen")).filter((f) => f.endsWith(".js")).map((f) => join(lot, "lesen", f))];
const PAIE = /(^|\/)lohn[^/]*$|lohnsaetze|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView/i;

describe("R-B · pureté", () => {
  it.each(quellen)("%s : aucun lohn*, lohnsaetze, src/lib/lohn*, src/modules/lohn/** atteint ; ni supabase, ni réseau, ni paquet", (f) => {
    const r = reinheit(f);
    expect(r.dateien.filter((d) => PAIE.test(d))).toEqual([]);
    expect(r.verboten).toEqual([]);
  });
  it.each(["motor.js", "fragen.js"])("moteur pur %s : ne quitte pas src/modules/v2", (f) => {
    expect(reinheit(join(lot, f), { erlaubtUnter: join(lot, "..") }).verboten).toEqual([]);
  });
});
