// C 1219d (incident RECETTE, COORD2 11:35Z) — vitest n'imprime aucun cadre d'erreur (ligne ni code) d'un fichier de paie.
// Contre-épreuve dans un vitest FILS, sur un arbre factice hors dépôt (mkdtemp) : « lohnordner/zeile.js » lève ; son texte porte
// un témoin. Filtre posé → le témoin n'apparaît pas ; sans filtre → il apparaît (le banc prouve donc quelque chose).
// Aucun fichier de paie du dépôt n'est ouvert.
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process";
import { paieStackFilter, istPaieStreng } from "../../scripts/paie-garde.mjs";
const WURZEL = process.cwd();
const ZEUGE = "ZEUGE_C1219D_ZEILE";

function lauf(mitFilter) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "c1219d-stack-"));
  fs.symlinkSync(path.join(WURZEL, "node_modules"), path.join(d, "node_modules"));
  fs.mkdirSync(path.join(d, "lohnordner"));
  fs.writeFileSync(path.join(d, "lohnordner", "zeile.js"), `export function f() {\n  const ${ZEUGE} = 1;\n  throw new Error("faux " + ${ZEUGE});\n}\n`);
  fs.writeFileSync(path.join(d, "x.test.js"), `import { it } from "vitest";\nimport { f } from "./lohnordner/zeile.js";\nit("lève", () => { f(); });\n`);
  const filtre = mitFilter ? `import { paieStackFilter } from ${JSON.stringify(path.join(WURZEL, "scripts/paie-garde.mjs"))};\n` : "";
  fs.writeFileSync(path.join(d, "vitest.config.mjs"), `${filtre}export default { test: { include: ["x.test.js"]${mitFilter ? ", onStackTrace: paieStackFilter" : ""} } };\n`);
  const r = spawnSync(process.execPath, [path.join(WURZEL, "node_modules/vitest/vitest.mjs"), "run", "--root", d, "--config", path.join(d, "vitest.config.mjs")],
    { cwd: d, encoding: "utf8", env: { ...process.env, NO_COLOR: "1", FORCE_COLOR: "0" }, timeout: 120000 });
  fs.rmSync(d, { recursive: true, force: true });
  return `${r.stdout}\n${r.stderr}`;
}

describe("cadres d'erreur de paie", () => {
  it("① le filtre retire un cadre de paie et garde les autres", () => {
    expect(paieStackFilter(null, { file: "/x/src/lib/woche.js" })).toBe(false);
    expect(paieStackFilter(null, { file: "file:///x/src/modules/lohn/a.js" })).toBe(false);
    expect(paieStackFilter(null, { file: "/x/src/lib/zeit.js" })).toBe(true);
    expect(istPaieStreng("/tmp/a/lohnordner/zeile.js")).toBe(true);
  });
  it("② vite.config.js pose le filtre", () => {
    expect(fs.readFileSync(path.join(WURZEL, "vite.config.js"), "utf8")).toMatch(/onStackTrace: paieStackFilter,/);
  });
  it("③ contre-épreuve : sans filtre le témoin du fichier de paie factice est imprimé, avec le filtre il ne l'est pas", () => {
    const ohne = lauf(false); const mit = lauf(true);
    expect(ohne).toMatch(/1 failed/); expect(mit).toMatch(/1 failed/);
    expect(ohne).toMatch(/const ZEUGE_C1219D_ZEILE = 1/);
    expect(mit).not.toMatch(/const ZEUGE_C1219D_ZEILE = 1/);
    expect(ohne).toMatch(/zeile\.js:\d+:\d+/); expect(mit).not.toMatch(/zeile\.js:\d+:\d+/);   // aucun cadre (fichier:ligne:col) de paie
  }, 120000);
});
