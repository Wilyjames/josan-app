// SRV3-GRUND (23.12.2026) : aucune fonction Edge ne lit role_permissions en entier (l'API coupe à 1 000 lignes, la table en a près de 2 000).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
const DIR = path.join(process.cwd(), "supabase/functions");
const dateien = fs.readdirSync(DIR, { recursive: true }).map(String).filter((f) => /\.(ts|js)$/.test(f) && !f.includes("__tests__"));
const lesungen = (t) => [...t.matchAll(/from\(\s*["'`]role_permissions["'`]\s*\)\s*\.select\([^;]*;/g)].map((m) => m[0]);
describe("les fonctions Edge et la limite de 1 000 lignes", () => {
  it("chaque lecture de role_permissions nomme ce qu'elle cherche", () => {
    const alle = dateien.flatMap((f) => lesungen(fs.readFileSync(path.join(DIR, f), "utf8")).map((l) => [f, l]));
    expect(alle.length).toBeGreaterThan(1);
    expect(alle.filter(([, l]) => !/\.(eq|in)\(\s*["'`](rolle|permission)["'`]|\.range\(/.test(l))).toEqual([]);
  });
  it("konfig dit une panne de lecture au lieu de « personne n'a le droit »", () => {
    const t = fs.readFileSync(path.join(DIR, "konfig/index.ts"), "utf8");
    expect(t).toMatch(/if \(permsFehler\)[\s\S]{0,220}500/);
  });
});
