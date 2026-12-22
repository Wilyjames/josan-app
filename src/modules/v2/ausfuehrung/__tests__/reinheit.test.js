// V2 · T-A vague 2 · Pureté de L7 : aucun supabase, réseau ni stockage, même transitif ; aucune UI ; rien hors V2 ne l'importe.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4, point 9) : plus de filtre local de paie

const DIR = new URL("../", import.meta.url).pathname;
const MOTOREN = ["index.js", "tore.js", "vorpruefung.js", "ausfuehren.js", "wiederaufnahme.js", "wirkung.js"];

describe("Pureté de v2/ausfuehrung (CONTRAT §1)", () => {
  for (const f of MOTOREN) {
    it(`${f} : aucun supabase, réseau ni stockage, même transitif`, () => {
      expect(reinheit(join(DIR, f)).verboten).toEqual([]);
    });
  }
  it("aucun .jsx (pas d'UI)", () => {
    const alle = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? alle(join(d, n)) : [join(d, n)]));
    expect(alle(DIR).filter((x) => x.endsWith(".jsx"))).toEqual([]);
  });
  it("aucun fichier hors de la V2 n'importe v2/ausfuehrung (clé AUS = app identique)", () => {
    const SRC = new URL("../../../../", import.meta.url).pathname;
    const alle = (d) => readdirSync(d).flatMap((n) => {
      const p = join(d, n);
      if (n === "node_modules" || p.includes("/src/modules/v2/")) return [];
      return statSync(p).isDirectory() ? alle(p) : /\.(jsx?|mjs)$/.test(n) ? [p] : [];
    });
    // Registre exact (K-CORR-PREEX-C, 20.12) : pglite-ausschluss-1219 (0bb2c6ed1e, n°48 K-REVUE-3 D2) CITE le chemin du banc
    // ein-ausfuehrer-r6-1219 comme donnée (liste des écartés) ; il ne l'importe pas — vérifié juste en dessous.
    // 22.12 (K5, planspiel:ville_passation_1222, AUS : non chargé) : la passation de la ville LIT les états (aucun geste) — LISTE EXACTE
    const PASSATION = ["dossiers.js", "fach.js", "schranken.js"].map((n) => `modules/planspiel1215/host/plan1222/ville-passation/${n}`);
    const CITE = "__tests__/pglite-ausschluss-1219.test.js";
    expect(alle(SRC).filter((p) => /v2\/ausfuehrung/.test(readFileSync(p, "utf8"))).map((p) => p.slice(SRC.length)).sort()).toEqual([CITE, ...PASSATION].sort());
    for (const f of PASSATION) for (const [, n] of readFileSync(join(SRC, f), "utf8").matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*v2\/ausfuehrung/g)) expect(n, f).not.toMatch(/\b(ausfuehren|verzichten|menschAntwort|wasRueckgaengig)\b/);
    expect(readFileSync(join(SRC, CITE), "utf8")).not.toMatch(/(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*)["'`][^"'`]*v2\/ausfuehrung/);
  });
});
