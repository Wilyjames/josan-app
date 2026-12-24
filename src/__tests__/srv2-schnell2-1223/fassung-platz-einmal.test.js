// SRV2-SCHNELL (24.12.2026) · 20261223665000_fassung_platz_rollen_einmal_1224, arbre entier sur PGlite. DONNÉES INVENTÉES.
//  ① même place et mêmes lignes visibles pour chaque compte (tous les profils, inactif, Mitarbeiter, inconnu, non connecté), règle « seul le profil actif
//  compte » et suppléance allumées et éteintes ; ② rollen_von n'est plus appelée par ligne des droits ; ③ pose, rejeu, inverse, corps inattendu.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261223665000_fassung_platz_rollen_einmal_1224", MIG = fs.readFileSync(`supabase/migrations/${N}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${N}_inverse.sql`, "utf8");
const UIDS = [...KONTEN.map((k) => k.id), "00000000-0000-4000-8000-00000000dead", null], von = (d) => KONTEN.find((k) => k.drole === d).id;
let db, BASIS; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (id, f) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [id ? JSON.stringify({ sub: id, role: "authenticated" }) : ""]); await db.exec("set local role authenticated"); return await f(); } catch (e) { return `fehler ${e.code}`; } finally { await db.exec("rollback"); } };
const platz = (u) => als(u, () => q("select public.planspiel_fassung_platz() p"));
const aufnahme = async () => {
  const out = {};
  for (const nur of ["false", "true"]) for (const vert of ["aus", "an"]) {
    await q("insert into public.app_config (key, value) values ('rechte_nur_aktives_profil', $1::jsonb) on conflict (key) do update set value = excluded.value", [nur]);
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, "fix:vertretung_recht_1217": vert })]);
    for (const u of UIDS) out[`${nur}/${vert}/${u}`] = [await platz(u), await als(u, () => q("select fassung, teil from public.planspiel_fassung order by 1, 2"))];
  }
  return out;
};
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;
const koerper = async () => (await q("select prosrc from pg_proc where proname = 'planspiel_fassung_platz'"))[0].prosrc;
// combien de fois rollen_von est appelée pendant UNE question (compteur de la base elle-même)
const zaehler = async () => (await q("select coalesce(sum(calls), 0)::int n from pg_stat_xact_user_functions where funcname = 'rollen_von'"))[0].n;
const aufrufe = async () => { await db.exec("set track_functions = 'all'"); await db.exec("begin"); try {
  const davor = await zaehler();   // le compteur continue d'une question à l'autre : on compte la différence
  await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: von("chefin"), role: "authenticated" })]); await q("select public.planspiel_fassung_platz()");
  return (await zaehler()) - davor; } finally { await db.exec("rollback"); } };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  await q("update public.profiles set droles = array['lohn', 'einsatzleiter'] where drole = 'chefin'"); await q("update public.profiles set aktiv = false where drole = 'unterkunft'");
  for (const d of ["chefin", "master", "lnb"]) await q("insert into public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am) values ($1, 'd1', '{\"a\":1}', now())", [`h1.${(await platz(von(d)))[0].p}`]);
  await q("insert into public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am) values ('ohnepunkt', 'd1', '{\"a\":1}', now()), ('h1.fremd', 'd1', '{\"a\":1}', now())");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223665000 : la place de la lecture gardée, les rôles lus une fois", () => {
  it("rollen_von : une poignée d'appels, plus un par ligne de role_permissions", async () => {
    const zeilen = (await q("select count(*)::int n from public.role_permissions"))[0].n; expect(zeilen).toBeGreaterThan(500);
    expect(await koerper()).not.toContain("SRV2"); expect(await aufrufe()).toBeGreaterThan(zeilen);
    await db.exec(MIG); expect(await aufrufe()).toBeLessThan(6); await db.exec(INV);
  }, 120000);
  it("mêmes places, mêmes lignes ; pose, rejeu, inverse à l'identique ; corps inattendu laissé", async () => {
    const vor = await aufnahme(), ff = await alle();
    expect(await koerper()).toContain("planspiel_buero_aktiv_1223");
    await db.exec(MIG); expect(await koerper()).toContain("SRV2 20261223665000"); expect(await koerper()).toContain("planspiel_buero_aktiv_1223");
    expect(await aufnahme()).toEqual(vor);
    const v = (nur, u) => vor[`${nur}/aus/${u}`];
    expect(v("false", von("chefin"))[0]).not.toEqual(v("true", von("chefin"))[0]);          // la règle du profil actif change bien la place
    expect(v("false", von("chefin"))[1]).toHaveLength(2); expect(v("false", von("lnb"))[1]).toHaveLength(1);   // la sienne (+ la ligne sans point chez la direction)
    expect(v("false", von("unterkunft"))).toEqual([[{ p: null }], []]); expect(v("false", null)[0]).not.toEqual(v("false", von("lnb"))[0]);
    const einmal = await alle(); await db.exec(MIG); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { await db.exec(INV); expect(await alle()).toBe(ff); }
    await db.exec("create or replace function public.planspiel_fassung_platz() returns text language sql stable security definer set search_path = '' as $$ select 'x' $$");
    await db.exec(MIG); await db.exec(INV); expect(await koerper()).toBe(" select 'x' ");
  }, 300000);
});
