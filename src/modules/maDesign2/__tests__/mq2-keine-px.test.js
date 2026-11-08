// ============================================================
//  08.11 · MA-DESIGN-2b (C.rel-cets, rejet de 8eb8710914 ; resserré après le verdict kto8) — AUCUNE taille
//  brute dans le lot, même dans une chaîne JS, et aucun style en ligne hors des largeurs calculées des barres.
//   ① aucun fichier de src/modules/maDesign2 (hors __tests__) : ni fontSize "Npx", ni font-size:Npx,
//     ni `style={{…}}` autre que EXACTEMENT `width: \`${…}%\``, ni `style={identifiant}` ;
//   ② stil.js : jetons seulement — aucune taille brute (px, rem, em, pt, vw, vh, ch, ex), ni hex, ni rgba ;
//   ③ mutants DE SOURCE (kto8) : chaque contournement greffé dans le vrai fichier est attrapé —
//     a) couleur greffée dans le style de largeur, b) objet style hors JSX, c) font-size:0.8rem dans stil.js ;
//     plus les témoins d'origine (fontSize "13px", font-size:12.5px).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const dateien = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory()
  ? (e.name === "__tests__" ? [] : dateien(join(d, e.name))) : (/\.(js|jsx|css)$/.test(e.name) ? [join(d, e.name)] : []));
const ohneKommentare = (s) => String(s).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");

const pxFehler = (src) => [
  ...[...src.matchAll(/fontSize\s*:\s*["'`][^"'`]*\d+(?:\.\d+)?px/g)].map((m) => m[0]),
  ...[...src.matchAll(/font-size\s*:\s*\d+(?:\.\d+)?px/g)].map((m) => m[0]),
];
const BARRE = /^width:\s*`\$\{[^`]*\}%`$/;   // la SEULE forme admise : la largeur calculée, seule
const stilFehler = (src) => [
  ...[...src.matchAll(/style=\{\{([^}]*(?:\}[^}]+)*?)\}\}/g)].map((m) => m[1].trim()).filter((s) => !BARRE.test(s)),
  ...[...src.matchAll(/style=\{(?!\{)\s*([A-Za-z_$][\w$.]*)/g)].map((m) => `style={${m[1]}}`),
];
const rohGroesse = (css) => [...ohneKommentare(css).matchAll(/\d*\.?\d+(?:px|rem|em|pt|vw|vh|ch|ex)\b/g)].map((m) => m[0]);
const farbeRoh = (css) => [...ohneKommentare(css).matchAll(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g)].map((m) => m[0]);
const fehlerAlle = (src) => [...pxFehler(src), ...stilFehler(src)];

const STUNDEN = readFileSync(join(ROOT, "stunden", "Stunden.jsx"), "utf8");
const STIL = readFileSync(join(ROOT, "stil.js"), "utf8");

describe("MA-DESIGN-2b · aucun px brut, aucun style en ligne", () => {
  const files = dateien(ROOT);
  it("① ni taille de police en px, ni style en ligne (hors largeur des barres seule), ni style={variable}", () => {
    const fehler = files.flatMap((f) => fehlerAlle(readFileSync(f, "utf8")).map((x) => `${f.slice(ROOT.length)} : ${x}`));
    expect(files.length).toBeGreaterThan(5);
    expect(fehler).toEqual([]);
    expect((STUNDEN.match(/style=\{\{\s*width:\s*`\$\{/g) || []).length).toBe(2);   // les deux largeurs des barres Urlaub, rien d'autre
  });
  it("② stil.js : jetons seulement (aucune taille brute, aucun hex, aucun rgba)", () => {
    expect(rohGroesse(STIL)).toEqual([]);
    expect(farbeRoh(STIL)).toEqual([]);
  });
  it("③ mutants de source (kto8) : chaque contournement est attrapé", () => {
    // a) une couleur greffée dans le style de largeur de barre
    const a = STUNDEN.replace(/style=\{\{\s*width:\s*(`\$\{[^`]*\}%`)\s*\}\}/, 'style={{ width: $1, color: "red" }}');
    expect(a).not.toBe(STUNDEN);
    expect(fehlerAlle(a).length).toBeGreaterThan(0);
    // b) un objet style posé hors JSX
    const b = STUNDEN.replace('<div className="mx-q-luft2" />', '<div className="mx-q-luft2" style={Z} />').replace("export function Stunden(", "const Z = { fontSize: 13 };\nexport function Stunden(");
    expect(b).not.toBe(STUNDEN);
    expect(fehlerAlle(b)).toContain("style={Z}");
    // c) une taille brute en rem dans stil.js
    const c = STIL.replace(".maapp .mx-q-leise{color:var(--tx-muted)}", ".maapp .mx-q-leise{color:var(--tx-muted);font-size:0.8rem}");
    expect(c).not.toBe(STIL);
    expect(rohGroesse(c)).toEqual(["0.8rem"]);
    // témoins d'origine
    expect(pxFehler(STUNDEN.replace('className="mx-info mx-q-klein"', 'className="mx-info" style={{ fontSize: "13px" }}'))).toHaveLength(1);
    expect(rohGroesse(STIL.replace("{min-width:0}", "{min-width:0;font-size:12.5px}"))).toEqual(["12.5px"]);
  });
});
