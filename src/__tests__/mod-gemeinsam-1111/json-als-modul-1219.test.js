// ============================================================
//  RACCORD (19.12.2026) — le greffon commun `jsonAlsModul` de _chromium.js (einSkript/buendeln) : un .json de l'app devient
//  un module JS ordinaire de même valeur ; rien d'autre n'est touché ; une scène qui importe un .json s'assemble et lit la
//  même valeur que Node. Données : un fichier JSON de l'app, lu seulement.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import vm from "node:vm";
import { jsonAlsModul, buendeln } from "./_chromium.js";

const JSON_DATEI = path.join(process.cwd(), "src/lib/fix403-gardes.json");

describe("jsonAlsModul", () => {
  it("un .json de l'app → `export default <même contenu>` (module JS)", () => {
    const r = jsonAlsModul.load(JSON_DATEI);
    expect(r.moduleType).toBe("js");
    expect(r.code.startsWith("export default ")).toBe(true);
    expect(JSON.parse(r.code.slice("export default ".length).replace(/;\s*$/, ""))).toEqual(JSON.parse(readFileSync(JSON_DATEI, "utf8")));
  });
  it("ne touche ni les modules virtuels, ni node_modules, ni le code", () => {
    expect(jsonAlsModul.load("\0leer:x.json")).toBe(null);
    expect(jsonAlsModul.load(path.join(process.cwd(), "node_modules/react/package.json"))).toBe(null);
    expect(jsonAlsModul.load(path.join(process.cwd(), "src/lib/fix403.js"))).toBe(null);
  });
  it("buendeln : une scène qui importe un .json s'assemble (iife) et lit la même valeur", async () => {
    const skript = await buendeln(`import G from "src/lib/fix403-gardes.json"; globalThis.__g = G;`);
    expect(skript).not.toMatch(/__buendelFehler/);
    const ctx = { globalThis: {} }; ctx.globalThis = ctx; vm.runInNewContext(skript, ctx);
    expect(ctx.__g).toEqual(JSON.parse(readFileSync(JSON_DATEI, "utf8")));
  }, 120000);
});
