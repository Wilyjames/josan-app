// ============================================================
//  N1 · 20261213696150 (13.12.2026) — CORRECTIF de 696000 : netz_verteilung_an() rendue à la Verteilung T16.
//   ① netz_verteilung_an() = corps de 20261204200500, mot pour mot ; elle suit netz:verteilung_1204 (et plus
//      zwilling:eine_verteilung_1213) ; droits = sans 696000
//   ② netz_eine_verteilung_an() = le corps de 696000 sous son nom ; netz_motor_traeger l'appelle (seul changement)
//   ③ le moteur : mêmes porteurs que sous 696000, clé AN et AUS
//   ④ l'inverse rend l'état de 696000 mot pour mot et n'efface rien
//  Données inventées.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(f, "utf8");
const MIG = "20261213696150_n1_verteilung_an_zurueck.sql";
const M = lies(`supabase/migrations/${MIG}`);
const INV = lies(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`);
const T16 = lies("supabase/migrations/20261204200500_netz_verteilung.sql");
const M696 = lies("supabase/migrations/20261213696000_n1_netz_traeger_verteilung.sql");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const J = (x) => JSON.stringify(x);

let neu, vor696, ohneFix;
const eins = async (db, sql, p) => (await db.query(sql, p)).rows[0].r;
const prosrc = (db, sig) => eins(db, `select prosrc r from pg_proc where oid = 'public.${sig}'::regprocedure`);
const rechte = (db, sig) => eins(db, `select jsonb_build_object('a', has_function_privilege('authenticated', 'public.${sig}', 'execute'),
  'n', has_function_privilege('anon', 'public.${sig}', 'execute'), 's', has_function_privilege('service_role', 'public.${sig}', 'execute'),
  'def', (select prosecdef from pg_proc where oid = 'public.${sig}'::regprocedure), 'cfg', (select proconfig from pg_proc where oid = 'public.${sig}'::regprocedure)) r`);
const schalter = (db, o) => db.query(`update public.app_config set value = coalesce(value, '{}'::jsonb) - 'zwilling:eine_verteilung_1213' - 'netz:verteilung_1204' || $1::jsonb where key = 'read_from'`, [J(o)]);
const ALLE = `select jsonb_agg(jsonb_build_object('f', f.id, 't', d::date, 'tr', public.netz_motor_traeger(f.id, d::date)) order by f.id, d) r
  from public.tagesbericht_funktionen f cross join generate_series(date '2026-12-10', date '2026-12-16', interval '1 day') d`;

beforeAll(async () => {
  neu = await weltAufbauen();
  vor696 = await weltAufbauen({ ohne: ["20261213696000_n1_netz_traeger_verteilung.sql", MIG] });
  ohneFix = await weltAufbauen({ ohne: [MIG] });
  for (const db of [neu, vor696, ohneFix]) await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
}, 1_800_000);
afterAll(async () => { for (const db of [neu, vor696, ohneFix]) if (db) await db.close(); });

describe("N1 · 696150 : netz_verteilung_an() rendue à T16", () => {
  it("① corps de 20261204200500 mot pour mot ; même corps et mêmes droits que sans 696000", async () => {
    expect(korpus(M, "netz_verteilung_an")).toBe(korpus(T16, "netz_verteilung_an"));
    expect(await prosrc(neu, "netz_verteilung_an()")).toBe(korpus(T16, "netz_verteilung_an"));
    expect(await prosrc(neu, "netz_verteilung_an()")).toBe(await prosrc(vor696, "netz_verteilung_an()"));
    expect(await rechte(neu, "netz_verteilung_an()")).toEqual(await rechte(vor696, "netz_verteilung_an()"));
  });
  it("① elle suit netz:verteilung_1204, plus zwilling:eine_verteilung_1213", async () => {
    await schalter(neu, { "zwilling:eine_verteilung_1213": "an" });
    expect(await eins(neu, "select public.netz_verteilung_an() r")).toBe(false);
    await schalter(neu, { "netz:verteilung_1204": "an" });
    expect(await eins(neu, "select public.netz_verteilung_an() r")).toBe(true);
    expect(await eins(neu, "select public.netz_eine_verteilung_an() r")).toBe(false);
    await schalter(neu, {});
  });
  it("② netz_eine_verteilung_an = le corps de 696000 ; netz_motor_traeger : seul l'appel renommé", async () => {
    expect(korpus(M, "netz_eine_verteilung_an")).toBe(korpus(M696, "netz_verteilung_an"));
    expect(await prosrc(neu, "netz_eine_verteilung_an()")).toBe(korpus(M696, "netz_verteilung_an"));
    const tr = await prosrc(neu, "netz_motor_traeger(text,date)");
    expect(tr).toBe(korpus(M, "netz_motor_traeger"));
    expect(tr).toBe(korpus(M696, "netz_motor_traeger").replace("public.netz_verteilung_an()", "public.netz_eine_verteilung_an()"));
    expect(tr).not.toContain("public.netz_verteilung_an()");
    expect(await rechte(neu, "netz_eine_verteilung_an()")).toEqual({ ...(await rechte(ohneFix, "netz_verteilung_an()")) });
  });
  it("③ le moteur : mêmes porteurs que sous 696000, clé de la règle AN et AUS (T16 AN ou AUS n'y change rien)", async () => {
    for (const o of [{}, { "zwilling:eine_verteilung_1213": "an" }, { "zwilling:eine_verteilung_1213": "an", "netz:verteilung_1204": "an" }, { "netz:verteilung_1204": "an" }]) {
      await schalter(neu, o); await schalter(ohneFix, { ...o, "netz:verteilung_1204": undefined });
      const ref = o["zwilling:eine_verteilung_1213"] ? { "zwilling:eine_verteilung_1213": "an" } : {};
      await schalter(ohneFix, ref);
      expect(await eins(neu, ALLE), J(o)).toEqual(await eins(ohneFix, ALLE));
    }
    await schalter(neu, {}); await schalter(ohneFix, {});
  }, 600_000);
  it("④ l'inverse : l'état de 696000 mot pour mot, rien d'effacé", async () => {
    expect(korpus(INV, "netz_verteilung_an")).toBe(korpus(M696, "netz_verteilung_an"));
    expect(korpus(INV, "netz_motor_traeger")).toBe(korpus(M696, "netz_motor_traeger"));
    const sql = (t) => t.replace(/^\s*--.*$/gm, "");
    expect(sql(INV)).not.toMatch(/\b(drop|delete|truncate)\b/i);
    expect(sql(M)).not.toMatch(/\b(drop|delete|truncate)\b/i);
    await neu.query("begin");
    try {
      await neu.exec(INV);
      expect(await prosrc(neu, "netz_verteilung_an()")).toBe(await prosrc(ohneFix, "netz_verteilung_an()"));
      expect(await prosrc(neu, "netz_motor_traeger(text,date)")).toBe(await prosrc(ohneFix, "netz_motor_traeger(text,date)"));
    } finally { await neu.query("rollback"); }
  });
});
