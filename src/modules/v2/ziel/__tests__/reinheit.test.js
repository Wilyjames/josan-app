// V2 · ZIEL (T-B) — pureté : aucun import supabase, même transitif ; aucun réseau ni stockage ; rien hors kern et ziel.
import { describe, it, expect } from "vitest";
import { resolve } from "node:path";
import { readdirSync } from "node:fs";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const DIR = resolve(__dirname, "..");
const V2 = resolve(__dirname, "../..");
const dateien = [...readdirSync(DIR).filter((f) => f.endsWith(".js")).map((f) => resolve(DIR, f)), ...readdirSync(resolve(DIR, "lesen")).map((f) => resolve(DIR, "lesen", f))];

describe("ziel · reinheit", () => {
  for (const f of dateien) it(f.slice(V2.length), () => {
    const r = reinheit(f, { erlaubtUnter: V2 });
    expect(r.verboten).toEqual([]);
    expect(r.dateien.every((d) => d.includes("/v2/kern/") || d.includes("/v2/ziel/"))).toBe(true);
  });
  it("aucun fichier .jsx (pas d'écran)", () => {
    expect(readdirSync(DIR).some((f) => f.endsWith(".jsx"))).toBe(false);
  });
});
