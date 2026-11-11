// ============================================================
//  F22b (11.11.2026) — eslint : la faute de CONFIGURATION.
//
//  MESURÉ sur la candidate du train 30 (`npx eslint src --quiet`) :
//  205 erreurs dans 137 fichiers, dont 85 `no-undef` — `__dirname` (39),
//  `process` (36), `Buffer` (10). 84 des 85 sont dans des fichiers de BANC
//  (`__tests__/`, `*.test.js(x)`) : vitest les joue sous Node, où ces trois
//  noms EXISTENT ; `eslint.config.js` ne déclarait que les globales du
//  navigateur. Ce n'est pas le code qui est faux, c'est la config.
//
//  LA CORRECTION : un bloc de plus dans eslint.config.js, pour les seuls
//  fichiers de banc, qui AJOUTE les globales de Node. Aucune règle n'est
//  désactivée, aucun dossier n'est ignoré : ③ et ④ le tiennent.
//
//  (La 85e, `Buffer` dans src/lib/ohneSitzungWache.js, est du code d'APP :
//  elle reste rouge et part à son propriétaire.)
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";

const WURZEL = fileURLToPath(new URL("../../", import.meta.url));
const CFG = readFileSync(new URL("../../eslint.config.js", import.meta.url), "utf8");
const eslint = () => new ESLint({ cwd: WURZEL });
const undef = (r) => r.messages.filter((m) => m.ruleId === "no-undef").map((m) => `${m.line}: ${m.message}`);

//  Trois témoins, un par nom — tous rouges avant.
const TEMOINS = [
  ["__dirname", "src/__tests__/startWache.test.js"],
  ["process", "src/__tests__/pose-depuis-le-cloud.test.js"],
  ["Buffer", "src/__tests__/lot-g2/_welt.js"],
];

describe("F22b — les bancs tournent sous Node : eslint le sait", () => {
  it.each(TEMOINS)("① « %s » n'est plus « not defined » dans un banc (%s)", async (_nom, datei) => {
    const [r] = await eslint().lintFiles([datei]);
    expect(undef(r)).toEqual([]);
  }, 120000);

  it("② un banc de module (hors src/__tests__) et un banc .jsx sont couverts aussi", async () => {
    const rs = await eslint().lintFiles([
      "src/modules/fuhrpark/__tests__/audit-1011-m2-tuev-eine-farbe.test.js",
      "src/__tests__/ui-bilanz-qm-breite.test.jsx",
    ]);
    expect(rs.flatMap(undef)).toEqual([]);
  }, 120000);

  it("③ la règle n'est PAS éteinte : dans du code d'app, `process` reste une erreur ; dans un banc, un nom inconnu aussi", async () => {
    const e = eslint();
    const code = "export const x = process.env.A;\n";
    const [app] = await e.lintText(code, { filePath: "src/modules/audit/_f22b-temoin.js" });
    expect(undef(app)).toEqual(["1: 'process' is not defined."]);
    const [banc] = await e.lintText("export const y = nichtDefiniert + __dirname;\n", { filePath: "src/modules/audit/__tests__/_f22b-temoin.test.js" });
    expect(undef(banc)).toEqual(["1: 'nichtDefiniert' is not defined."]);
  }, 120000);

  it("④ la config : aucune règle mise à 'off', aucun dossier de code ignoré, le bloc des bancs n'ajoute que des globales", () => {
    expect(CFG).not.toMatch(/['"]off['"]|:\s*0\s*[,}]/);
    const m = CFG.match(/globalIgnores\(\[([^\]]*)\]\)/);
    expect(m[1]).not.toMatch(/'src|__tests__|\.test\./);
    const i = CFG.indexOf("files: ['**/__tests__/**/*.{js,jsx}', '**/*.test.{js,jsx}']");
    expect(i, "le bloc des bancs existe").toBeGreaterThan(0);
    const bloc = CFG.slice(i, CFG.indexOf("\n  },", i));
    expect(bloc).toContain("globals: globals.node");
    expect(bloc).not.toMatch(/rules|ignores/);
  });

  //  Tranché par A.chef-qualite (11.11) : les harnais transverses de
  //  src/__tests__ sans module propriétaire sont à F22b. Rouges avant :
  //  retest-spur l.12 (`/* global process */`, doublon de la config) et
  //  _explain.js l.28 (import `ohneSupabaseExtension` jamais lu — `spielen`
  //  du décor l'applique déjà).
  it("⑤ les harnais sans propriétaire passent eslint, sans erreur", async () => {
    const rs = await eslint().lintFiles([
      "src/__tests__/kollision/retest-spur.test.js",
      "src/__tests__/sim5-korrektur-perf/_explain.js",
      "src/__tests__/lot-g2/_welt.js", // l.175 : preserve-caught-error (la cause passe avec l'erreur)
    ]);
    expect(rs.flatMap((r) => r.messages.filter((m) => m.severity === 2).map((m) => `${r.filePath.split("/").pop()}:${m.line}: ${m.ruleId}`))).toEqual([]);
  }, 120000);
});
