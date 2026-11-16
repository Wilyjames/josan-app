// ============================================================
//  audit2 perf P2 · 10.11.2026 — PAS DE CHUNK-FAÇADE POUR UN MODULE DÉJÀ CHARGÉ.
//  Un `import()` d'un module que le graphe charge DÉJÀ statiquement ne retarde rien : le build
//  émet seulement une façade de 60 à 220 octets (« import{o as e}from"./App-….js";export{e as …} »),
//  un fichier de plus sous assets/ et un aller-retour de plus au clic.
//  Mesuré au build : dossierRepository, bilanzRepository, woerterbuchRepository (chunk App) et
//  diagBackfillSchalter (écran Diagnose) — 136 → 132 fichiers sous assets/.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

describe("audit2 perf P2 — imports statiques, plus de façades", () => {
  it("smart.demodata : les trois portes du module smart sont importées en tête", () => {
    const q = lies("lib/demo/smart.demodata.js");
    for (const n of ["dossierRepository", "bilanzRepository", "woerterbuchRepository"]) {
      expect(q, n).toMatch(new RegExp(`^import .*\\{ ${n} \\} from "\\.\\./\\.\\./modules/smart/${n}\\.js";`, "m"));
      expect(q, n).not.toMatch(new RegExp(`await import\\("[^"]*${n}\\.js"\\)`));
    }
  });
  it("DiagnoseView : le Schalter et sa logique pure sont importés en tête", () => {
    const q = lies("modules/diagnose/components/DiagnoseView.jsx");
    expect(q).toMatch(/import \{ DIAG_BACKFILL_TABLES_AN \} from "\.\.\/\.\.\/\.\.\/lib\/diagBackfillSchalter\.js";/);
    expect(q).toMatch(/import \{ backfillInPhasenGeschuetzt \} from "\.\.\/backfill\.js";/);
    expect(q).not.toMatch(/await import\("[^"]*(diagBackfillSchalter|\/backfill)\.js"\)/);
  });
});
