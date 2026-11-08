// ============================================================
//  W4 · 27.10.2026 — UNE VERSION, UNE MIGRATION.
//  Deux branches W4 avaient posé chacune un fichier 20261027040000_* : la
//  version est la clé de supabase_migrations.schema_migrations, le second
//  `db push` aurait échoué (ou sauté un fichier). La version d'un fichier
//  est son préfixe numérique ; elle ne se partage pas.
// ============================================================
import { it, expect } from "vitest";
import { readdirSync } from "node:fs";

it("chaque migration porte une version à elle", () => {
  const dateien = readdirSync(new URL("../../../supabase/migrations/", import.meta.url)).filter((f) => f.endsWith(".sql"));
  const je = new Map();
  for (const f of dateien) {
    const v = f.split("_")[0];
    je.set(v, [...(je.get(v) || []), f]);
  }
  expect([...je.values()].filter((l) => l.length > 1)).toEqual([]);
});
