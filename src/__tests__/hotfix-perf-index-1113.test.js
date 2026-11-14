// ============================================================
//  HOTFIX PERF 13.11.2026 · LE FICHIER D'ENTRÉE NE PORTE PLUS LE TUTORIEL.
//
//  Constat (M2.nav37, perf-1113/MESURE.md) : depuis 8148f73663, le fichier
//  d'entrée « index », chargé AVANT le formulaire de connexion, passait de
//  139 à 427 Ko gzip. Cause : `src/lib/geraete-konto.js` importait deux noms
//  de clés depuis `tutorial/lauf.js` et `tutorial/seiten.js`, et tirait ainsi
//  tout le tutoriel (une centaine de modules) avant le login.
//  Remède : les deux clés vivent dans `tutorial/schluessel.js`, qui n'importe
//  rien. Ce banc l'épingle :
//   ① geraete-konto n'atteint, par ses imports statiques, aucun fichier du
//     tutoriel autre que schluessel.js (témoin : seiten.js, lui, en atteint) ;
//   ② schluessel.js n'importe rien ;
//   ③ les valeurs des clés ne changent pas (déjà écrites chez les gens), et
//     lauf.js / seiten.js ré-exportent exactement les mêmes.
//  Lecture de fichiers seulement : ni DOM, ni réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as SCHLUESSEL from "../lib/tutorial/schluessel.js";
import { FORTSCHRITT_KEY as LAUF_KEY } from "../lib/tutorial/lauf.js";
import { ANGEBOTEN_SEITEN_KEY as SEITEN_KEY } from "../lib/tutorial/seiten.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TUTORIAL = path.join(SRC, "lib", "tutorial") + path.sep;
const ENDUNGEN = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx"];
// Imports et ré-exports STATIQUES seulement : un import() dynamique fait un
// fichier à part, il ne gonfle pas le fichier d'entrée.
const STATISCH = /^\s*(?:import|export)\s[^;]*?\sfrom\s*["']([^"']+)["']|^\s*import\s*["']([^"']+)["']/gm;

function aufloesen(von, spec) {
  if (!spec.startsWith(".")) return null;
  const basis = path.resolve(path.dirname(von), spec);
  for (const e of ENDUNGEN) {
    const p = basis + e;
    if (fs.existsSync(p) && fs.statSync(p).isFile()) return p;
  }
  return null;
}

function erreichbar(start) {
  const gesehen = new Set();
  const stapel = [start];
  while (stapel.length) {
    const datei = stapel.pop();
    if (gesehen.has(datei)) continue;
    gesehen.add(datei);
    const text = fs.readFileSync(datei, "utf8");
    for (const m of text.matchAll(STATISCH)) {
      const ziel = aufloesen(datei, m[1] || m[2]);
      if (ziel && ziel.startsWith(SRC)) stapel.push(ziel);
    }
  }
  return gesehen;
}

const rel = (p) => path.relative(SRC, p).split(path.sep).join("/");

describe("hotfix perf 13.11 : geraete-konto ne tire pas le tutoriel dans le fichier d'entrée", () => {
  it("① geraete-konto n'importe (statiquement, en chaîne) aucun chapitre du tutoriel — seulement tutorial/schluessel.js", () => {
    const tutorial = [...erreichbar(path.join(SRC, "lib", "geraete-konto.js"))]
      .filter((p) => p.startsWith(TUTORIAL))
      .map(rel)
      .sort();
    expect(tutorial).toEqual(["lib/tutorial/schluessel.js"]);
  });

  it("① témoin de non-vacuité : seiten.js, lui, atteint lauf.js et sichtRegister.js (le parcours lit vraiment les imports)", () => {
    const tutorial = [...erreichbar(path.join(TUTORIAL, "seiten.js"))].filter((p) => p.startsWith(TUTORIAL)).map(rel);
    expect(tutorial).toEqual(expect.arrayContaining([
      "lib/tutorial/lauf.js", "lib/tutorial/schluessel.js", "lib/tutorial/seiten.js", "lib/tutorial/sichtRegister.js",
    ]));
  });

  it("② tutorial/schluessel.js n'importe rien", () => {
    const text = fs.readFileSync(path.join(TUTORIAL, "schluessel.js"), "utf8");
    expect(text).not.toMatch(/^\s*import\b/m);
    expect(text).not.toMatch(/\bfrom\s*["']/);
    expect(text).not.toMatch(/\bimport\s*\(/);
  });

  it("③ les clés gardent leurs valeurs, et lauf.js / seiten.js ré-exportent les mêmes", () => {
    expect(SCHLUESSEL.FORTSCHRITT_KEY).toBe("josan:tutorial:fortschritt");
    expect(SCHLUESSEL.ANGEBOTEN_SEITEN_KEY).toBe("josan:tutorial:angeboten-seiten");
    expect(Object.keys(SCHLUESSEL).sort()).toEqual(["ANGEBOTEN_SEITEN_KEY", "FORTSCHRITT_KEY"]);
    expect(LAUF_KEY).toBe(SCHLUESSEL.FORTSCHRITT_KEY);
    expect(SEITEN_KEY).toBe(SCHLUESSEL.ANGEBOTEN_SEITEN_KEY);
  });
});
