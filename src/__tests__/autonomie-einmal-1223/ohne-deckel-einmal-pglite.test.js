// 20261223676000 sur l'arbre entier des migrations (PGlite, données inventées) : la clé fix:autonomie_ohne_deckel_1221 lue une fois par instruction.
//   ① mêmes plafonds qu'avant pour toutes les lignes du catalogue, clé AN, AUS et absente ; ② une clé basculée dans la transaction est vue aussitôt ;
//   ③ un coût fixe, plus une lecture par ligne ; ④ mêmes droits ; ⑤ l'inverse rend le corps d'avant, la pose se rejoue.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const N = "20261223676000_autonomie_ohne_deckel_einmal_1223", KEY = "fix:autonomie_ohne_deckel_1221";
const MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (w) => q("update public.app_config set value = (coalesce(value, '{}'::jsonb) - $1::text) || case when $2::text is null then '{}'::jsonb else jsonb_build_object($1::text, $2::text) end where key = 'read_from'", [KEY, w]);
const grenzen = async () => (await q("select jsonb_object_agg(id, public.zwilling_autonomie_grenze(id)) r from public.zwilling_katalog"))[0].r;
const kopf = async () => (await q("select md5(prosrc) m, provolatile v, prosecdef d, proconfig::text c, proacl::text a from pg_proc where oid = 'public.autonomie_ohne_deckel_tx()'::regprocedure"))[0];
const SCANS = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";
const lesungen = async () => {
  await db.exec("begin");
  try {
    const v = (await q(`select ${SCANS} r`))[0].r;
    await q("select count(public.autonomie_ohne_deckel_tx()) from generate_series(1, 200) g where g > 0 and public.autonomie_ohne_deckel_tx() is not null");
    return (await q(`select ${SCANS} r`))[0].r - v;
  } finally { await db.exec("rollback"); }
};

describe("autonomie_ohne_deckel_tx : une lecture par instruction", () => {
  beforeAll(async () => { db = await weltAufbauen(); await q("insert into public.app_config (key, value) values ('read_from', '{}') on conflict (key) do nothing"); }, 900000);
  afterAll(async () => { await db?.close(); });

  it("① mêmes plafonds qu'avant, clé AN, AUS et absente", async () => {
    const neu = [], alt = [];
    for (const w of ["an", "aus", null]) { await karte(w); neu.push(await grenzen()); }
    await db.exec(INV);
    for (const w of ["an", "aus", null]) { await karte(w); alt.push(await grenzen()); }
    await db.exec(MIG);
    expect(neu).toEqual(alt); expect(Object.keys(neu[0]).length).toBeGreaterThan(50);
    expect(neu[0], "la clé change bien des plafonds").not.toEqual(neu[1]); expect(neu[1]).toEqual(neu[2]);
  }, 300000);

  it("② une clé basculée dans la transaction est vue aussitôt", async () => {
    const an = async () => (await q("select public.autonomie_ohne_deckel_tx() r"))[0].r;
    await db.exec("begin");
    try { const r = []; for (const w of ["an", "aus", "an", null]) { await karte(w); r.push(await an(), await an()); } expect(r).toEqual([true, true, false, false, true, true, false, false]); }
    finally { await db.exec("rollback"); }
  });

  it("③ un coût fixe ; avec le corps d'avant, une lecture par appel", async () => {
    expect(await lesungen()).toBeLessThanOrEqual(2);
    await db.exec(INV); const alt = await lesungen(); await db.exec(MIG);
    expect(alt).toBeGreaterThanOrEqual(200);
  });

  it("④⑤ mêmes droits ; l'inverse rend le corps de 20261221950000 ; la pose se rejoue", async () => {
    const neu = await kopf(); await db.exec(INV); const alt = await kopf();
    const f = fs.readFileSync("supabase/migrations/20261221950000_autonomie_ohne_deckel_1221.sql", "utf8"), i = f.indexOf("function public.autonomie_ohne_deckel_tx()"), a = f.indexOf("as $$", i) + 5;
    expect((await q("select md5($1::text) m", [f.slice(a, f.indexOf("$$;", a))]))[0].m).toBe(alt.m);
    expect([neu.a, neu.d, neu.c]).toEqual([alt.a, alt.d, alt.c]); expect([neu.v, alt.v]).toEqual(["v", "s"]);
    await db.exec(MIG); await db.exec(MIG); expect(await kopf()).toEqual(neu);
  });
});
