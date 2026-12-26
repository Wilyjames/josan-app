// T36 (12.11.2026, M2.u-app1-a) — tout import RELATIF du code de l'app (statique, export…from, import() littéral)
// doit pointer vers un fichier qui existe. Né de la faute MaPlan @550e9e2295 : sortie d'App.jsx vers src/modules/ma,
// ses import("../modules/notifications/push.js") n'avaient pas suivi → vite « Failed to resolve import », l'app ne
// chargeait plus. Les bancs de texte (E1) et de rendu SSR (E2) ne le voyaient pas : l'import() dort dans un useEffect.
// Lecture statique seulement (aucun build, aucun navigateur).
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { parse } from "@babel/parser";

const WURZEL = path.resolve(new URL("../../..", import.meta.url).pathname);
const DATEIEN = execFileSync("git", ["ls-files", "src"], { cwd: WURZEL, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).split("\n")
  .filter((f) => /\.(m?js|jsx|tsx?)$/.test(f) && !/__tests__|\.test\.|\.spec\./.test(f));
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", ".ts", ".tsx", "/index.js", "/index.jsx", "/index.ts"];
const gibt = (abs) => ENDUNGEN.some((e) => existsSync(abs + e) && statSync(abs + e).isFile());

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

// le seul module fabriqué par le build (scripts/lib/ma-leicht.mjs, resolveId et load) : il n'existe jamais sur le disque
const GEBAUT = Object.fromEntries(["bueroTeile.gebaut.js", "bueroSpaet.gebaut.js", "blaetter.gebaut.js", "maNach.gebaut.js", "appDispo.gebaut.jsx", "appMa.gebaut.jsx", "appSpaet.gebaut.jsx"].map((f) => [`src/legacy/bueroTor.jsx ./${f}`, "scripts/lib/ma-leicht.mjs"]));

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
      if (!gibt(path.resolve(WURZEL, path.dirname(f), spec.split("?")[0])) && !GEBAUT[`${f} ${spec}`]) fehlt.push(`${f}:${zeile} ${spec}`);
    // Z4 (23.12, perf:ma_leicht_1223) : fichier VIRTUEL, écrit par scripts/lib/ma-leicht.mjs au build ; bueroTor.jsx n'entre dans l'app que sous cette clé
    expect(readFileSync(path.join(WURZEL, "scripts/lib/ma-leicht.mjs"), "utf8")).toContain("resolveId(q) { for (const t of GEBAUT.keys())");
    expect(fehlt).toEqual([]);   // ce fichier virtuel est la seule entrée de GEBAUT
    for (const [k, baut] of Object.entries(GEBAUT)) expect(readFileSync(path.join(WURZEL, baut), "utf8") + readFileSync(path.join(WURZEL, "scripts/lib/app-teile.mjs"), "utf8"), k).toContain(k.split("/").pop());   // l'exception tombe avec son fabricant
  }, 120000);   // 23.12 : 12 à 17 s mesurées seul, plus de 20 s à côté d'une autre série ; le délai, pas la mesure
});
