// C2-LIVRAISON (lot I12) — banc du contrôle docs-only de docs/plan-1217/compte2/LIVRAISON-C2.md.
// Lit seulement le document, git et une copie temporaire du document ; aucun fichier de src/ ni de paie.
// Prérequis : `git fetch origin 'reprise/c2-*' reprise/pose-1217-l reprise/plan-1217 reprise/audit-16-1218 reprise/p-audit-09-10-1218`.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  DOC, shasAus, paareAus, schluesselAus, ficheFuer, brancheVoll, zaehlen, pruefen,
} from "../pruefen.mjs";

const text = fs.readFileSync(DOC, "utf8");

describe("C2-LIVRAISON · lecture du document (pur)", () => {
  it("relève les sha entre ` ` et les paires branche @ sha", () => {
    expect(shasAus("a `0123456789` b `0123456789` `abcdef0123`")).toEqual(["0123456789", "abcdef0123"]);
    expect(paareAus("c2-zeit @ `9e51937e3d` et reprise/audit-16-1218 @ `84d2f0eae9`")).toEqual([
      { branche: "reprise/c2-zeit-1219", sha: "9e51937e3d" },
      { branche: "reprise/audit-16-1218", sha: "84d2f0eae9" },
    ]);
    expect(brancheVoll("c2-perf-1219")).toBe("reprise/c2-perf-1219");
  });

  it("nomme la fiche d'une clé comme docs/schalter", () => {
    expect(ficheFuer("concept:v2_chiffres_1219")).toBe("docs/schalter/concept-v2-chiffres-1219.md");
    expect(ficheFuer("zwilling:chat_ereignis_1219")).toBe("docs/schalter/zwilling-chat-ereignis-1219.md");
    expect(schluesselAus("x concept:v2_a_1219, zwilling:b_1213 concept:v2_a_1219")).toEqual(["concept:v2_a_1219", "zwilling:b_1213"]);
  });

  it("compte les sections (a2) branches, (c1) clés, (d) migrations, (e) BESOIN et patchs", () => {
    const z = zaehlen(text);
    expect(z.branchen).toBe(71);
    expect(z.schluessel).toBe(44);
    expect(z.migrationen).toBe(1);
    expect(z.besoin).toBe(72);
    expect(z.mitPatch).toBe(15);
  });

  it("le document cite la seule migration du compte 2 et son inverse", () => {
    expect(text).toContain("20261219503600_v2_chat_ereignis.sql");
    expect(text).toContain("supabase/rollback/20261219503600_v2_chat_ereignis_inverse.sql");
  });
});

describe("C2-LIVRAISON · contrôle git (--check)", () => {
  it("chaque sha existe sur origin, chaque paire est dans sa branche, chaque clé a sa fiche", () => {
    const r = pruefen();
    expect(r.fehler).toEqual([]);
    expect(r.shas).toBeGreaterThan(60);
    expect(r.schluessel).toBeGreaterThan(40);
  }, 120000);

  it("attrape une sha inventée, une paire hors branche et une clé sans fiche (mutants)", () => {
    const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "c2-livraison-")), "doc.md");
    fs.writeFileSync(tmp, text
      + "\nsha inventée `0000000000`\n"
      + "c2-zeit @ `cc0e8ad3db`\n"
      + "clé concept:v2_nirgends_1219\n");
    const r = pruefen({ doc: tmp });
    expect(r.fehler).toContain("sha 0000000000 : sur aucune branche d'origin");
    expect(r.fehler).toContain("reprise/c2-zeit-1219 @ cc0e8ad3db : sha hors de la branche");
    expect(r.fehler).toContain("clé concept:v2_nirgends_1219 : fiche docs/schalter/concept-v2-nirgends-1219.md introuvable");
    expect(r.fehler).toHaveLength(3);
  }, 120000);
});
