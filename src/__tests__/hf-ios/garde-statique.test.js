// HF-IOS 30.11.2026 — LE GARDE-FOU STATIQUE.
//  ① Aucun lookbehind (« (?<! », « (?<= ») dans src hors bancs : c'est une SyntaxError au PARSE sur iOS/Safari < 16.4,
//     et la compilation (oxc) ne sait que le transformer en `RegExp("…")`, qui jette à l'évaluation du module — le
//     morceau entier tombe. Ni littéral, ni chaîne passée à `new RegExp`.
//  ② Le module de compatibilité est GLOBAL : il est le premier import de src/main.jsx et n'importe rien lui-même
//     (il s'évalue donc avant tout code de src). crypto.randomUUID, structuredClone, requestIdleCallback, Object.hasOwn
//     et .at() peuvent alors être appelés partout.
//  ③ La cible de compilation couvre Safari / iOS 14 (vite.config.js) ; le CSS garde la sienne.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const RACINE = path.resolve(SRC, "..");
function* dateien(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name === "__tests__" || e.name === "node_modules") continue; yield* dateien(p); }
    else if (/\.(m?js|cjs|jsx|ts|tsx)$/.test(e.name) && !/\.(test|spec)\.[a-z]+$/.test(e.name)) yield p;
  }
}

describe("hf-ios · garde-fou statique", () => {
  it("① aucun lookbehind dans src (hors bancs)", () => {
    const funde = [];
    for (const f of dateien(SRC)) {
      const t = fs.readFileSync(f, "utf8");
      t.split("\n").forEach((z, i) => { if (/\(\?<[!=]/.test(z)) funde.push(`${path.relative(RACINE, f)}:${i + 1}`); });
    }
    expect(funde).toEqual([]);
  });
  it("② src/lib/kompat.js est le PREMIER import de src/main.jsx, et n'importe rien", () => {
    const main = fs.readFileSync(path.join(SRC, "main.jsx"), "utf8");
    const imports = [...main.matchAll(/^\s*import\s+(?:[^"';]*?\s+from\s+)?["']([^"']+)["']/gm)].map((m) => m[1]);
    const erstes = /(?:^|;)\s*import\s+(?:[^"';]*?\s+from\s+)?["']([^"']+)["']/m.exec(main.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, ""));
    expect(erstes && erstes[1]).toBe("./lib/kompat.js");
    expect(imports.length).toBeGreaterThan(1);
    const kompat = fs.readFileSync(path.join(SRC, "lib/kompat.js"), "utf8");
    expect(/^\s*import[\s{"']/m.test(kompat)).toBe(false);
    expect(/\bimport\s*\(/.test(kompat)).toBe(false);
    for (const api of ["randomUUID", "hasOwn", "\"at\"", "structuredClone", "requestIdleCallback", "cancelIdleCallback"]) expect(kompat).toContain(api);
  });
  it("③ build.target couvre Safari/iOS 14 ; cssTarget inchangé (baseline 16.4)", () => {
    const cfg = fs.readFileSync(path.join(RACINE, "vite.config.js"), "utf8");
    expect(cfg).toMatch(/\btarget: \[[^\]]*'safari14'[^\]]*'ios14'/);
    expect(cfg).toMatch(/\bcssTarget: \[[^\]]*'safari16\.4'[^\]]*'ios16\.4'/);
  });
});
