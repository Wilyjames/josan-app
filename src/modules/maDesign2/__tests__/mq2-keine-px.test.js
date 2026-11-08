// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-cets, rejet de 8eb8710914) — AUCUNE taille de police en px brut dans le lot,
//  même dans une chaîne JS (`fontSize: "13px"`), que design.schrift-einheitlich ne voit pas.
//   ① aucun fichier de src/modules/maDesign2 (hors __tests__) : ni fontSize "Npx", ni font-size:Npx,
//     ni style en ligne autre que la largeur calculée des barres (`width: \`${…}%\``) ;
//   ② stil.js : jetons seulement (pas de px, pas de hex, pas de rgba) ;
//   ③ mutant : le détecteur attrape un fontSize "13px" et un font-size:12.5px glissés dans une source.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const dateien = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? (e.name === "__tests__" ? [] : dateien(join(d, e.name))) : (/\.(js|jsx|css)$/.test(e.name) ? [join(d, e.name)] : []));
export const pxFehler = (src) => [
  ...[...src.matchAll(/fontSize\s*:\s*["'`][^"'`]*\d+(?:\.\d+)?px/g)].map((m) => m[0]),
  ...[...src.matchAll(/font-size\s*:\s*\d+(?:\.\d+)?px/g)].map((m) => m[0]),
];
const inlineStile = (src) => [...src.matchAll(/style=\{\{([^}]*)\}\}/g)].map((m) => m[1].trim()).filter((s) => !/^width:\s*`\$\{/.test(s));

describe("MA-DESIGN-2b · aucun px brut", () => {
  const files = dateien(ROOT);
  it("① ni taille de police en px, ni style en ligne (hors largeurs des barres)", () => {
    const fehler = files.flatMap((f) => [...pxFehler(readFileSync(f, "utf8")), ...inlineStile(readFileSync(f, "utf8"))].map((x) => `${f.slice(ROOT.length)} : ${x}`));
    expect(files.length).toBeGreaterThan(5);
    expect(fehler).toEqual([]);
  });
  it("② stil.js : jetons seulement", () => {
    const s = readFileSync(join(ROOT, "stil.js"), "utf8").replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "");
    expect(s).not.toMatch(/\d+(?:\.\d+)?px/);
    expect(s).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });
  it("③ mutant : le détecteur attrape les px glissés", () => {
    expect(pxFehler('<div style={{ fontSize: "13px" }} />')).toHaveLength(1);
    expect(pxFehler(".maapp .x{font-size:12.5px}")).toHaveLength(1);
    expect(pxFehler('<div className="mx-info mx-q-klein" />')).toEqual([]);
    expect(inlineStile('<i style={{ width: `${a}%` }} /><b style={{ color: "red" }} />')).toEqual(['color: "red"']);
  });
});
