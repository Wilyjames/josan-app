// V2 · L6 · pureté : aucun import supabase (même transitif), aucun réseau, aucun stockage ; aucun écran n'importe le lot (clé AUS = app identique).
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const V2 = resolve(__dirname, "../..");
const SRC = resolve(__dirname, "../../../..");

function alleDateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "node_modules") alleDateien(p, out); } else if (/\.(js|jsx|mjs)$/.test(n)) out.push(p);
  }
  return out;
}

describe("gedaechtnis · pureté", () => {
  it("index.js et ses imports : sans supabase ni réseau ni stockage ; hors v2, seulement le planer pur importé par T-A", () => {
    const r = reinheit(resolve(__dirname, "../index.js"));
    expect(r.verboten).toEqual([]);
    const ausserhalb = r.dateien.filter((f) => !f.startsWith(V2)).map((f) => f.slice(SRC.length + 1)).sort();
    expect(ausserhalb).toEqual(["modules/autopilotRessourcen/inventar.js", "modules/autopilotRessourcen/planer.js"]);
    expect(r.dateien.length).toBeGreaterThan(5);
    // keine-lohn (REPRISE, v2/__tests__/keine-paie.test.js) : aucun fichier de paie dans la chaîne, même transitive
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/woche\.js$|vertretungQuelle\.js$/;
    expect(r.dateien.filter((f) => PAIE.test(f))).toEqual([]);
  });
  it("vague 2 : les tests du lot n'importent AUCUN module de l'app (seulement v2 et node:) — la concordance passe par le texte source", () => {
    for (const f of alleDateien(__dirname)) {
      const imports = [...readFileSync(f, "utf8").matchAll(/^import[^"']*["']([^"']+)["']/gm)].map((m) => m[1]);
      for (const i of imports) if (i.startsWith(".")) expect(resolve(__dirname, i).startsWith(V2), `${f} → ${i}`).toBe(true);
    }
  });
  it("aucun fichier hors de src/modules/v2 n'importe le lot ; le lot ne lit pas la paie", () => {
    const fremd = alleDateien(SRC).filter((f) => !f.startsWith(V2) && /v2\/gedaechtnis/.test(readFileSync(f, "utf8")));
    expect(fremd).toEqual([]);
    for (const f of alleDateien(resolve(__dirname, ".."))) {
      if (f.includes("__tests__")) continue;
      expect(readFileSync(f, "utf8")).not.toMatch(/from\s+["'][^"']*(lohn|AbwesenheitenView)/i);
    }
  });
});
