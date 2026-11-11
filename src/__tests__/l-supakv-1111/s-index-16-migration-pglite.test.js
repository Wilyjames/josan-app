// S-INDEX-16 · migration 20261111400300 (11.11.2026, A.l-supakv) — app_state_praefix_schluessel : les clés seules
// d'une famille, sous la MÊME RLS que la lecture directe (SECURITY INVOKER), par l'index des motifs.
// Rouge avant (fonction absente : 42883), vert après. Droits de PROD (baseline) et matrice scharf, comme m2/s-droits.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-0000000a1601", CH = "00000000-0000-4000-8000-0000000a1602";
let db;
async function als(sub, fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    return await fn();
  } catch (e) { return { code: e.code, message: e.message }; } finally { await db.exec("rollback"); }
}
const keys = async (sql, p) => (await db.query(sql, p)).rows.map((z) => z.key);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync("supabase/baseline/rollenrechte-produktion.json", "utf8"));
  await db.exec("set session_replication_role = replica"); await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [id, n, role, drole] of [[MA, "ma", "mitarbeiter", null], [CH, "ch", "disposition", "chefin"]]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, n + "@s16.test"]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)", [id, n + "@s16.test", role, drole, role === "mitarbeiter" ? "m-s16" : null]);
  }
  await db.exec(`insert into public.app_state (key, value, version) values
    ('backup:vor_wiederherstellung:g:1', '{"gross":"${"x".repeat(2000)}"}', 1),
    ('backup:vor_wiederherstellung:g:2', '{}', 1),
    ('backup:vor_wiederherstellung:h', '{}', 1),
    ('state:verwaltung', '{}', 1), ('state:hinweise', '{}', 1)
    on conflict (key) do nothing`);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261111400300 · app_state_praefix_schluessel", () => {
  it("la fonction existe et rend les clés de la famille, triées, sans valeur", async () => {
    const r = await als(CH, () => db.query("select * from public.app_state_praefix_schluessel('backup:vor_wiederherstellung:g:', 100)"));
    expect(r.code, r.message).toBeUndefined();
    expect(r.fields.map((f) => f.name)).toEqual(["key"]);
    expect(r.rows.map((z) => z.key)).toEqual(["backup:vor_wiederherstellung:g:1", "backup:vor_wiederherstellung:g:2"]);
  });

  it("même RLS que la lecture directe, pour chaque compte (SECURITY INVOKER : aucune clé en plus)", async () => {
    for (const sub of [CH, MA]) for (const p of ["backup:", "state:"]) {
      const viaFn = await als(sub, () => keys("select key from public.app_state_praefix_schluessel($1, 20000)", [p]));
      const direkt = await als(sub, () => keys("select key from public.app_state where starts_with(key, $1) order by key collate \"C\"", [p]));
      expect(viaFn, `${sub} ${p}`).toEqual(direkt);
    }
  });

  it("plafond, préfixe vide, droits d'exécution (anon : non ; authenticated : oui)", async () => {
    expect((await als(CH, () => keys("select key from public.app_state_praefix_schluessel('backup:', 1)"))).length).toBe(1);
    expect(await als(CH, () => keys("select key from public.app_state_praefix_schluessel('', 100)"))).toEqual([]);
    const r = (await db.query("select has_function_privilege('anon', 'public.app_state_praefix_schluessel(text,integer)', 'execute') a, has_function_privilege('authenticated', 'public.app_state_praefix_schluessel(text,integer)', 'execute') b")).rows[0];
    expect(r).toEqual({ a: false, b: true });
  });

  it("le plan prend l'index des motifs (pas de Seq Scan)", async () => {
    // A.l-zero (11.11.2026) : sur 5 lignes sans statistiques, le Seq Scan EST le bon plan (une page) ; le banc
    // mesurait l'optimiseur sur une table vide, pas la fonction. Table de taille réelle (20 000 clés hors famille),
    // ANALYZE, puis le corps de la fonction tel qu'il s'exécute : plan GÉNÉRIQUE, préfixe en paramètre.
    // Vérifié aussi en vrai Postgres 16 (auto_explain du corps : Bitmap Index Scan on app_state_key_prefix_idx).
    await db.exec("begin");
    try {
      await db.exec(`insert into public.app_state (key, value, version)
        select 'state:eventlog_tag_s16_' || n, '{}', 1 from generate_series(1, 20000) n on conflict (key) do nothing;
        analyze public.app_state; set local plan_cache_mode = force_generic_plan`);
      const plaene = [];
      plaene.push((await db.query("explain select a.key from public.app_state a where a.key ~>=~ 'backup:' and a.key ~<~ ('backup:' || chr(1114111))")).rows.map((z) => Object.values(z)[0]).join(" "));
      await db.exec("prepare s16_koerper(text, integer) as select a.key from public.app_state a where $1 is not null and $1 <> '' and a.key ~>=~ $1 and a.key ~<~ ($1 || chr(1114111)) order by a.key limit greatest(coalesce($2, 20000), 0)");
      plaene.push((await db.query("explain execute s16_koerper('backup:vor_wiederherstellung:g:', 20000)")).rows.map((z) => Object.values(z)[0]).join(" "));
      await db.exec("deallocate s16_koerper");
      for (const plan of plaene) {
        expect(plan).toMatch(/app_state_key_prefix_idx/);
        expect(plan, "Seq Scan sur app_state").not.toMatch(/Seq Scan on app_state/);
      }
    } finally { await db.exec("rollback"); }
  });
});
