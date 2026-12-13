// ============================================================
//  Q7 · INVENTAIRE EXÉCUTÉ — toutes les migrations jouées comme sur la plateforme
//  (privilèges par défaut d'un projet Supabase neuf), puis le catalogue interrogé :
//   ① chaque table de public a la RLS ;
//   ② anon : aucune table, une seule fonction (konto_vor_anfrage, la pré-requête PostgREST) ;
//   ③ chaque fonction security definer de public fige son search_path ;
//   ④ chaque vue lisible par authenticated filtre elle-même (security_invoker, ou un prédicat de droit) ;
//   ⑤ les tables de la paie (lohn_*) et de la santé : aucune policy ouverte (using true) ;
//   ⑥ les nouveautés Q7 : la table de trace et nachziehen sont fermées à authenticated.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { q7Welt } from "./_q7.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
beforeAll(async () => { db = await q7Welt(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7 · inventaire du serveur", () => {
  it("① les 541 tables (ou plus) de public ont toutes la RLS", async () => {
    const t = await q(`select c.relname t, c.relrowsecurity rls from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','p')`);
    expect(t.length).toBeGreaterThanOrEqual(541);
    expect(t.filter((x) => !x.rls).map((x) => x.t)).toEqual([]);
  }, 120000);

  it("② anon n'a aucune table ni vue, et n'exécute qu'une fonction : konto_vor_anfrage()", async () => {
    const t = await q(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r','p','v','m')
        and (has_table_privilege('anon', c.oid, 'select') or has_table_privilege('anon', c.oid, 'insert')
          or has_table_privilege('anon', c.oid, 'update') or has_table_privilege('anon', c.oid, 'delete'))`);
    expect(t).toEqual([]);
    const f = await q(`select p.oid::regprocedure::text s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')`);
    expect(f.map((x) => x.s)).toEqual(["konto_vor_anfrage()"]);
  }, 120000);

  it("③ chaque fonction security definer de public fige son search_path", async () => {
    const f = await q(`select p.oid::regprocedure::text s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosecdef
        and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) c where c like 'search_path=%')`);
    expect(f.map((x) => x.s)).toEqual([]);
  }, 120000);

  it("④ chaque vue lisible par authenticated filtre elle-même (security_invoker, ou un prédicat de droit dans son WHERE)", async () => {
    const v = await q(`select c.relname v, coalesce(c.reloptions, '{}') o, pg_get_viewdef(c.oid) d
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('v','m') and has_any_column_privilege('authenticated', c.oid, 'select')`);
    expect(v.length).toBeGreaterThan(0);
    for (const x of v) {
      const invoker = x.o.includes("security_invoker=true");
      const filtre = /authorize\(|eigene_mitarbeiter_id\(|auth\.uid\(\)/.test(x.d);
      expect(invoker || filtre, `${x.v} : ni security_invoker, ni filtre de droit`).toBe(true);
    }
  }, 120000);

  it("⑤ paie et santé : aucune policy « using (true) » sur lohn_*, medizinisch_*, personalakte_*, urlaub_*", async () => {
    const p = await q(`select c.relname t, p.polname, pg_get_expr(p.polqual, p.polrelid) qual
      from pg_policy p join pg_class c on c.oid = p.polrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname ~ '^(lohn_|lohnsatz|lohnkosten|medizinisch|personalakte|urlaub_)' and p.polpermissive`);
    expect(p.length).toBeGreaterThan(10);
    expect(p.filter((x) => x.qual === "true").map((x) => `${x.t}.${x.polname}`)).toEqual([]);
  }, 120000);

  it("⑥ Q7 : q7_sperre_nachzug et konto_gueltig_sperre_nachziehen() sont fermées à anon et authenticated", async () => {
    const t = (await q(`select has_table_privilege('authenticated', 'public.q7_sperre_nachzug', 'select') a,
      has_table_privilege('anon', 'public.q7_sperre_nachzug', 'select') b`))[0];
    expect(t).toEqual({ a: false, b: false });
    const f = (await q(`select has_function_privilege('authenticated', 'public.konto_gueltig_sperre_nachziehen()', 'execute') a,
      has_function_privilege('service_role', 'public.konto_gueltig_sperre_nachziehen()', 'execute') b`))[0];
    expect(f).toEqual({ a: false, b: true });
  }, 120000);
});
