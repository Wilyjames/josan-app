// ============================================================
//  12.11.2026 · SMART CH12 — 20261112420400 : AUCUNE fonction de la migration n'est exécutable
//  par anon (BLOQUE A.chef-uniques …orzc, NON A.mig …eahn ; c15-38-10 ④).
//  Vrai Postgres (PGlite), monde team-t2k complet, toutes les migrations.
//  ① les deux fonctions d'aide (smart_dauer_rhythmus_ok, smart_dauer_letzter_termin) : ni anon, ni
//     public, ni authenticated ne les exécutent ; service_role oui (la contrainte CHECK de la table,
//     à laquelle seul service_role écrit en direct) ;
//  ② TOUTES les fonctions créées par 420400 : anon = f ;
//  ③ les portes du compte gardent leur droit (authenticated exécute) et le calcul tourne toujours
//     par elles (définisseur).
//  ROUGE avant le revoke (① ②), VERT après.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../team-t2k/_welt.js";

const MIG = "20261112420400_smart_dauerauftrag_server.sql";
const HILFEN = ["public.smart_dauer_rhythmus_ok(jsonb)", "public.smart_dauer_letzter_termin(jsonb, timestamptz)"];
let db;
const darf = async (rolle, fn) => (await db.query("select has_function_privilege($1, $2, 'execute') ok", [rolle, fn])).rows[0].ok;

/** Les fonctions que la migration crée, lues dans son texte (nom + types d'arguments, comme Postgres les écrit). */
async function funktionenDerMigration() {
  const sql = readFileSync(new URL(`../../../supabase/migrations/${MIG}`, import.meta.url), "utf8");
  const namen = [...new Set([...sql.matchAll(/create or replace function public\.(\w+)\s*\(/gi)].map((m) => m[1]))];
  const out = [];
  for (const n of namen) {
    const r = await db.query("select p.oid::regprocedure::text sig from pg_proc p join pg_namespace s on s.oid = p.pronamespace where s.nspname = 'public' and p.proname = $1", [n]);
    for (const x of r.rows) out.push(x.sig);
  }
  return out;
}

beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("① les deux fonctions d'aide", () => {
  for (const fn of HILFEN) {
    it(`${fn} : anon, public et authenticated n'exécutent pas ; service_role oui`, async () => {
      expect(await darf("anon", fn)).toBe(false);
      expect(await darf("authenticated", fn)).toBe(false);
      const pub = (await db.query("select exists (select 1 from pg_proc p, aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where p.oid = $1::regprocedure and a.grantee = 0 and a.privilege_type = 'EXECUTE') x", [fn])).rows[0].x;
      expect(pub).toBe(false);
      expect(await darf("service_role", fn)).toBe(true);
    });
  }
});

describe("② toutes les fonctions de 420400", () => {
  it("anon n'exécute aucune d'elles", async () => {
    const fns = await funktionenDerMigration();
    expect(fns.length).toBeGreaterThanOrEqual(5);
    const offen = [];
    for (const fn of fns) if (await darf("anon", fn)) offen.push(fn);
    expect(offen).toEqual([]);
  });
});

describe("③ les portes gardent leur droit, le calcul tourne par elles", () => {
  it("authenticated exécute la porte de l'interrupteur ; le définisseur appelle les aides", async () => {
    expect(await darf("authenticated", "public.smart_dauerauftrag_server_an()")).toBe(true);
    const def = (await db.query("select prosecdef from pg_proc where oid = 'public.smart_dauerauftraege_vorbereiten(timestamptz)'::regprocedure")).rows[0].prosecdef;
    expect(def).toBe(true);
  });
});
