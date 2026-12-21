// T36 (12.11.2026, M2.u-app1-a) — tout import RELATIF du code de l'app (statique, export…from, import() littéral)
// doit pointer vers un fichier qui existe. Né de la faute MaPlan @550e9e2295 : sortie d'App.jsx vers src/modules/ma,
// ses import("../modules/notifications/push.js") n'avaient pas suivi → vite « Failed to resolve import », l'app ne
// chargeait plus. Les bancs de texte (E1) et de rendu SSR (E2) ne le voyaient pas : l'import() dort dans un useEffect.
// Lecture statique seulement (aucun build, aucun navigateur).
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, existsSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { execFileSync } from "node:child_process";
import path from "node:path";
import { parse } from "@babel/parser";

const WURZEL = path.resolve(new URL("../../..", import.meta.url).pathname);
const DATEIEN = execFileSync("git", ["ls-files", "src"], { cwd: WURZEL, encoding: "utf8" }).split("\n")
  .filter((f) => /\.(m?js|jsx|tsx?)$/.test(f) && !/__tests__|\.test\.|\.spec\./.test(f));
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", ".ts", ".tsx", "/index.js", "/index.jsx", "/index.ts"];
const gibt = (abs) => ENDUNGEN.some((e) => __fsRoh.existsSync(abs + e) && __fsRoh.statSync(abs + e).isFile());   // C 1219d : résoudre un import = vérifier un NOM (jamais lu), hors gardeFsStreng

// Le greffon « typescript » seulement pour .ts/.tsx : sous lui, Babel applique la règle TS « export { X } avant
// l'import de X = non défini » — or en JavaScript (ESM) les imports sont hissés et `export { X }; import { X } …`
// est valide (nachtragTerrainRepository.js, 1b269350b1). Un .js se lit comme du JavaScript, pas comme du TS.
export function relativeImporte(src, datei = "") {
  const ast = parse(src, { sourceType: "module", plugins: /\.tsx?$/.test(datei) ? ["jsx", "typescript"] : ["jsx"] });
  const out = [];
  const lauf = (n) => {
    if (!n || typeof n.type !== "string") return;
    let spec = null;
    if (/^(ImportDeclaration|ExportNamedDeclaration|ExportAllDeclaration)$/.test(n.type) && n.source) spec = n.source.value;
    if (n.type === "CallExpression" && n.callee.type === "Import" && n.arguments[0]) {
      const a = n.arguments[0];
      if (a.type === "StringLiteral") spec = a.value;
      else if (a.type === "TemplateLiteral" && a.expressions.length === 0) spec = a.quasis[0].value.cooked;
    }
    if (spec && spec.startsWith(".")) out.push({ spec, zeile: n.loc.start.line });
    for (const k in n) { if (k === "loc") continue; const v = n[k]; if (Array.isArray(v)) v.forEach(lauf); else if (v && typeof v === "object") lauf(v); }
  };
  lauf(ast.program);
  return out;
}

describe("T36 · imports relatifs résolus (statiques et import())", () => {
  it("le banc voit bien un import() dynamique (témoin)", () => {
    expect(relativeImporte('function f(){ import("../x/y.js").then(()=>{}); }')).toEqual([{ spec: "../x/y.js", zeile: 1 }]);
  });
  it("le banc refuse le chemin fautif de MaPlan @550e9e2295 (témoin)", () => {
    expect(gibt(path.resolve(WURZEL, "src/modules/ma", "../modules/notifications/push.js"))).toBe(false);
    expect(gibt(path.resolve(WURZEL, "src/modules/ma", "../notifications/push.js"))).toBe(true);
  });
  it("aucun import relatif non résolu dans src (hors bancs)", () => {
    expect(DATEIEN.length).toBeGreaterThan(50);
    const fehlt = [];
    for (const f of DATEIEN) for (const { spec, zeile } of relativeImporte(readFileSync(path.join(WURZEL, f), "utf8"), f))
      if (!gibt(path.resolve(WURZEL, path.dirname(f), spec.split("?")[0]))) fehlt.push(`${f}:${zeile} ${spec}`);
    expect(fehlt).toEqual([]);
  });
});
