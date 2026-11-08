// 08.11.2026 · LAUF 4 · B1 — LES DONNÉES DE LA MAQUETTE NE PARTENT JAMAIS EN PRODUCTION.
//  ① aucun fichier de l'app (hors bancs) n'importe STATIQUEMENT maquetteB1.demodata.js :
//     seul un import() à la demande, derrière la démo, peut le charger ;
//  ② la porte d'entrée `?dev=ma` est fermée hors développement (import.meta.env.DEV = false).
import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { harnischKonto } from "../../dev-harnisch.js";
import * as daten from "../maquetteB1.demodata.js";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

function dateien(dir, out = []) {
  for (const n of readdirSync(dir)) {
    const p = join(dir, n);
    if (statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "node_modules") dateien(p, out); }
    else if (/\.(js|jsx|mjs)$/.test(n) && !/\.test\.(js|jsx)$/.test(n)) out.push(p);
  }
  return out;
}

export function statischeImporteVon(quelle, ziel) {
  return [...quelle.matchAll(/(?:^|\n)\s*import\s[^;]*?from\s*["']([^"']+)["']|(?:^|\n)\s*import\s*["']([^"']+)["']|(?:^|\n)\s*export\s[^;]*?from\s*["']([^"']+)["']/g)]
    .map((m) => m[1] || m[2] || m[3]).filter((s) => s.includes(ziel));
}

describe("B1 · maquetteB1.demodata.js n'entre pas dans l'app", () => {
  it("aucun import statique hors bancs", () => {
    const fautifs = dateien(SRC).filter((f) => statischeImporteVon(readFileSync(f, "utf8"), "maquetteB1.demodata").length);
    expect(fautifs).toEqual([]);
  });
  it("le détecteur voit un import statique (contre-preuve)", () => {
    expect(statischeImporteVon('import { MAQUETTE_B1_CHATS } from "../lib/demo/maquetteB1.demodata.js";', "maquetteB1.demodata")).toHaveLength(1);
    expect(statischeImporteVon('const m = await import("../lib/demo/maquetteB1.demodata.js");', "maquetteB1.demodata")).toHaveLength(0);
  });
  it("?dev=ma est fermé hors développement", () => {
    expect(harnischKonto("?dev=ma&mid=dorian-hellmann", false)).toBeNull();
    expect(harnischKonto("?demo=ma&mid=dorian-hellmann", false)).toBeNull();
    expect(harnischKonto("?dev=ma&mid=dorian-hellmann", true)).toMatchObject({ role: "mitarbeiter", __devDemo: true });
  });
  it("le fichier ne porte que des données figées", () => {
    for (const [k, v] of Object.entries(daten)) {
      expect(typeof v === "function", k).toBe(false);
      if (v && typeof v === "object") expect(Object.isFrozen(v), k).toBe(true);
    }
  });
});
