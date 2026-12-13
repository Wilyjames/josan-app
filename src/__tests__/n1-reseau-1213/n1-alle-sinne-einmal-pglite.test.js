// ============================================================
//  N1 · 20261213696400 (13.12.2026, ordre Z1 « plus aucun rouge ») — zwilling_alle_sinne_an() lue UNE fois par instruction.
//   ① même réponse que 120000 : absente / « aus » / autre → false ; « an » → true
//   ② 1 et 300 appels dans une instruction : UNE lecture d'app_config ; un changement de la clé dans la transaction est vu
//   ③ droits : service_role seul, SECURITY DEFINER, search_path vide ; l'inverse = le corps de 120000 mot pour mot, rien d'effacé
//  Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync("supabase/migrations/20261213696400_n1_alle_sinne_einmal.sql", "utf8");
const INV = fs.readFileSync("supabase/rollback/20261213696400_n1_alle_sinne_einmal_inverse.sql", "utf8");
const S120 = fs.readFileSync("supabase/migrations/20261213120000_zwilling_alle_sinne.sql", "utf8");
const block = (s) => { const a = s.indexOf("create or replace function public.zwilling_alle_sinne_an()"); const g = "grant execute on function public.zwilling_alle_sinne_an() to service_role;"; return s.slice(a, s.indexOf(g, a) + g.length); };
const CLE = "zwilling:alle_sinne_1213";
const scans = "(select sum(pg_stat_get_xact_numscans(x))::int from (select 'public.app_config'::regclass::oid x union all select i.indexrelid from pg_index i where i.indrelid = 'public.app_config'::regclass) y)";

let db;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0].r;
const setze = (v) => db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - '${CLE}') || excluded.value`, [JSON.stringify(v == null ? {} : { [CLE]: v })]);

beforeAll(async () => { db = await weltAufbauen(); }, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("N1 · 696400 : zwilling_alle_sinne_an une fois par instruction", () => {
  it("① même réponse que 120000", async () => {
    for (const [v, soll] of [[null, false], ["aus", false], ["AN", false], ["an", true]]) {
      await setze(v);
      expect(await eins("select public.zwilling_alle_sinne_an() r"), String(v)).toBe(soll);
    }
    await setze(null);
  });
  it("② 1 et 300 appels : UNE lecture d'app_config ; un changement dans la transaction est vu", async () => {
    await setze("an");
    const messen = async (n) => {
      await db.exec("begin");
      try {
        const v = await eins(`select ${scans} r`);
        const r = await eins(`select bool_and(public.zwilling_alle_sinne_an()) r from generate_series(1, ${n})`);
        return { r, ac: (await eins(`select ${scans} r`)) - v, l: await eins("select current_setting('josan.zwilling_alle_sinne_lesungen', true) r") };
      } finally { await db.exec("rollback"); }
    };
    const [klein, gross] = [await messen(1), await messen(300)];
    expect(klein).toEqual({ r: true, ac: 1, l: "1" });
    expect(gross).toEqual({ r: true, ac: 1, l: "1" });
    await db.exec("begin");
    try {
      expect(await eins("select public.zwilling_alle_sinne_an() r")).toBe(true);
      await db.query(`update public.app_config set value = value - '${CLE}' where key = 'read_from'`);
      expect(await eins("select public.zwilling_alle_sinne_an() r")).toBe(false);
    } finally { await db.exec("rollback"); }
    await setze(null);
  });
  it("③ droits, réglages ; inverse = corps de 120000, rien d'effacé", async () => {
    const r = (await db.query(`select has_function_privilege('authenticated', 'public.zwilling_alle_sinne_an()', 'execute') a,
      has_function_privilege('anon', 'public.zwilling_alle_sinne_an()', 'execute') n, has_function_privilege('service_role', 'public.zwilling_alle_sinne_an()', 'execute') s,
      p.prosecdef d, p.proconfig::text c from pg_proc p where p.oid = 'public.zwilling_alle_sinne_an()'::regprocedure`)).rows[0];
    expect({ a: r.a, n: r.n, s: r.s, d: r.d }).toEqual({ a: false, n: false, s: true, d: true });
    expect(r.c).toMatch(/search_path=(""|\\"\\")/);
    expect(block(INV)).toBe(block(S120));
    const sql = (t) => t.replace(/^\s*--.*$/gm, "");
    expect(sql(INV)).not.toMatch(/\b(drop|delete|truncate)\b/i);
    expect(sql(MIG)).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await db.exec("begin");
    try {
      await db.exec(INV);
      await setze("an");
      expect(await eins("select public.zwilling_alle_sinne_an() r")).toBe(true);
    } finally { await db.exec("rollback"); }
  });
});
