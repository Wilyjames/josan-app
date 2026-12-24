// C 1219d (incident RECETTE, COORD2 11:35Z) — hier : vitest n'imprimait aucun cadre d'erreur d'un fichier de paie ; voir plus bas.
// Contre-épreuve dans un vitest FILS, sur un arbre factice hors dépôt (mkdtemp) : « lohnordner/zeile.js » lève ; son texte porte
// un témoin.
// Aucun fichier de paie du dépôt n'est ouvert.
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { spawnSync } from "node:child_process";
import { paieStackFilter } from "../../scripts/paie-garde.mjs";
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

// 21.12.2026, ordre du Chef (« Retirez-moi cette garde ») : le filtre ne cache plus rien. Ce banc prouve maintenant le contraire d'hier :
// une erreur dans un fichier de paie montre son fichier, sa ligne et son code, comme toute autre erreur.
describe("cadres d'erreur de paie", () => {
  it("① le filtre garde tous les cadres, ceux de la paie aussi", () => {
    for (const file of ["/x/src/lib/woche.js", "file:///x/src/modules/lohn/a.js", "/x/src/lib/zeit.js"]) expect(paieStackFilter(null, { file })).toBe(true);
  });
  it("② vite.config.js ne pose aucun filtre", () => {
    expect(fs.readFileSync(path.join(WURZEL, "vite.config.js"), "utf8").split("\n").filter((l) => !l.trim().startsWith("//")).join("\n")).not.toMatch(/onStackTrace/);
  });
  it("③ dans un vrai lancement, avec ou sans l'ancien filtre, l'erreur du fichier de paie factice est imprimée", () => {
    for (const aus of [lauf(false), lauf(true)]) { expect(aus).toMatch(/1 failed/); expect(aus).toMatch(/const ZEUGE_C1219D_ZEILE = 1/); expect(aus).toMatch(/zeile\.js:\d+:\d+/); }
  }, 120000);
});
