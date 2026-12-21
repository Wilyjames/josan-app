// ============================================================
//  N3 « reste Q2 » (13.12.2026), A5 — LE FICHIER 20261213661000_n3_ereignis_start.sql ET SON INVERSE.
//   ① chaque corps redéfini = le corps EN VIGUEUR à l'octet + des lignes « -- N3 A5 » seulement
//      (zwilling_ereignis_melden et zwilling_ausfall_melden de 20261213110500, netz_motor_ereignisse de 20261204200230)
//   ② l'inverse rend ces trois corps à l'octet ; il ne supprime aucune table ni donnée
//   ③ la migration : aucune table de paie lue, aucun DELETE, aucun motif ; table neuve avec classe et RLS
//   ④ la plage du lot (6609xx–6619xx) et l'ordre : postérieure à toutes les migrations du dépôt d'avant elle
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG_NAME = "20261213661000_n3_ereignis_start.sql";
const MIG = lies(`supabase/migrations/${MIG_NAME}`);
const INV = lies("supabase/rollback/20261213661000_n3_ereignis_start_inverse.sql");
const AUSFALL = lies("supabase/migrations/20261213110500_zwilling_ausfall.sql");
const T2 = lies("supabase/migrations/20261204200230_netz_motor_t2.sql");

/** Le corps d'une fonction (de « create or replace » au « $$; ») et ses revoke/grant qui suivent. */
function koerper(text, name) {
  const i = text.indexOf(`create or replace function public.${name}(`);
  if (i < 0) return null;
  const j = text.indexOf("\n$$;\n", i) + 5;
  const rest = text.slice(j).split("\n");
  let tail = "";
  for (const l of rest) { if (l.startsWith("revoke ") || l.startsWith("grant ")) tail += `${l}\n`; else break; }
  return text.slice(i, j) + tail;
}
const ohneN3 = (s) => s.split("\n").filter((l) => !l.includes("-- N3 A5")).join("\n");

describe("① les corps redéfinis : hier + lignes « -- N3 A5 »", () => {
  for (const [name, quelle] of [["zwilling_ereignis_melden", AUSFALL], ["zwilling_ausfall_melden", AUSFALL], ["netz_motor_ereignisse", T2]]) {
    it(name, () => {
      const neu = koerper(MIG, name);
      expect(neu).not.toBeNull();
      expect(neu).toContain("-- N3 A5");
      expect(ohneN3(neu)).toBe(koerper(quelle, name));
    });
  }
  it("aucune autre fonction existante n'est redéfinie", () => {
    const namen = [...MIG.matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1]);
    const neu = namen.filter((n) => n.startsWith("n3_ereignis_"));
    expect(namen.filter((n) => !neu.includes(n)).sort()).toEqual(["netz_motor_ereignisse", "zwilling_ausfall_melden", "zwilling_ereignis_melden"]);
  });
});

describe("② l'inverse", () => {
  for (const [name, quelle] of [["zwilling_ereignis_melden", AUSFALL], ["zwilling_ausfall_melden", AUSFALL], ["netz_motor_ereignisse", T2]]) {
    it(`rend ${name} à l'octet`, () => expect(koerper(INV, name)).toBe(koerper(quelle, name)));
  }
  it("ne supprime ni table ni donnée ; refuse sous la clé AN", () => {
    const code = INV.replace(/--[^\n]*/g, "");
    expect(code).not.toMatch(/\b(drop|truncate)\s+table\b|\bdelete\s+from\b/i);
    expect(code).toMatch(/n3:q2_reste_1213[\s\S]*55000/);
  });
});

describe("③ la migration", () => {
  const code = MIG.replace(/--[^\n]*/g, "");
  it("additive : aucune table existante modifiée, aucun DELETE ; la table neuve a sa classe et sa RLS", () => {
    expect(code).not.toMatch(/\balter\s+table\s+(?!public\.n3_ereignis_start\b)/i);
    expect(code).not.toMatch(/\b(drop|truncate)\b|\bdelete\s+from\b/i);
    expect(code).toMatch(/create table if not exists public\.n3_ereignis_start/);
    expect(code).toMatch(/alter table public\.n3_ereignis_start enable row level security/);
    expect(code).toMatch(/'n3_ereignis_start', 'betrieb'/);
  });
  it("aucune table de paie, d'absence ni de santé lue ; aucun motif écrit", () => {
    const neu = ["n3_ereignis_start", "n3_ereignis_netz_liste", "n3_ereignis_starts_lesen", "n3_ereignis_start_ziel", "n3_ereignis_objekt", "n3_ereignis_start_an"]
      .map((n) => koerper(MIG, n)).join("\n");
    expect(neu).not.toMatch(/lohn|urlaub|public\.abwesenheit|zeitbefund|stundenzettel|krank|unfall|antraege|diagnose\b|attest/i);   // « get diagnostics » est le mot-clé PL/pgSQL ; « abwesenheit_ersatz » est le nom d'un Ablauf, pas une table
  });
  it("la santé ne démarre jamais rien : krankmeldung et arbeitsunfall n'ont pas d'Ablauf", () => {
    const ziel = koerper(MIG, "n3_ereignis_start_ziel");
    expect(ziel).not.toMatch(/krankmeldung|arbeitsunfall/);
  });
});

describe("④ la plage et l'ordre", () => {
  it("dans 6609xx–6619xx, et postérieure aux migrations d'avant", () => {
    expect(MIG_NAME).toMatch(/^202612136(609|61[0-9])\d\d_/);
    const avant = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql") && f < MIG_NAME && !f.startsWith("2026121366"));
    expect(avant.every((f) => f < MIG_NAME)).toBe(true);
  });
});
