// ============================================================
//  SRV2-SCHNELL (23.12.2026, compte 4) · 20261223629000_rollen_einmal_1223 (PGlite, arbre entier, monde de banc).
//   ① planspiel_fassung_platz : même texte pour chaque compte (tous les profils, inactif, sans profil, null), règle « seul le profil actif compte »
//      et suppléance allumées et éteintes ; ② mêmes lignes visibles de planspiel_fassung ;
//   ③ pose, rejeu, inverse à l'identique ; corps inattendu laissé tel quel.  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261223629000_rollen_einmal_1223.sql"); const INV = lies("supabase/rollback/20261223629000_rollen_einmal_1223_inverse.sql");
const FREMD = "00000000-0000-4000-8000-00000000dead"; const UIDS = [...KONTEN.map((k) => k.id), FREMD];
let db; let BASIS;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (id, s) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [id ? JSON.stringify({ sub: id, role: "authenticated" }) : ""]); await db.exec("set local role authenticated"); return await q(s); } catch (e) { return `fehler ${e.code} ${e.message}`; } finally { await db.exec("rollback"); } };
const aufnahme = async () => {
  const out = [];
  for (const [nur, vert] of [["false", "aus"], ["true", "aus"], ["false", "an"], ["true", "an"]]) {
    await q("insert into public.app_config (key, value) values ('rechte_nur_aktives_profil', $1::jsonb) on conflict (key) do update set value = excluded.value", [nur]);
    await q("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify({ ...BASIS, "fix:vertretung_recht_1217": vert })]);
    const s = {};
    for (const u of [...UIDS, null]) { s["platz/" + u] = await als(u, "select public.planspiel_fassung_platz() p"); s["zeilen/" + u] = await als(u, "select fassung, teil from public.planspiel_fassung order by 1, 2"); }
    out.push(s);
  }
  return out;
};
const alle = async () => (await q("select md5(string_agg(pg_get_functiondef(p.oid) || coalesce(p.proacl::text, '') || p.proowner, '|' order by p.oid)) m from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'"))[0].m;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec(INV);
  await db.exec(INV.match(/\$srv2alt\$([\s\S]*?)\$srv2alt\$/)[1]);   // le corps d'avant 20261223149000, que 629000 attend ; le corps d'aujourd'hui : srv2-schnell2-1223/fassung-platz-einmal.test.js
  BASIS = (await q("select value from public.app_config where key = 'read_from'"))[0].value;
  await q("update public.profiles set droles = array['lohn', 'einsatzleiter'] where drole = 'chefin'"); await q("update public.profiles set aktiv = false where drole = 'unterkunft'");
  for (const [i, d] of ["chefin", "master"].entries()) { const p = (await als(KONTEN.find((k) => k.drole === d).id, "select public.planspiel_fassung_platz() p"))[0].p; await q("insert into public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am) values ($1, 'd1', $2, now())", [`h1.${p}`, JSON.stringify({ i })]); }
  await q("insert into public.planspiel_fassung (fassung, teil, inhalt, hinterlegt_am) values ('ohnepunkt', 'd1', '{\"a\":1}', now()), ('h1.fremd', 'd1', '{\"a\":1}', now())");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261223629000 : les rôles d'un compte lus une fois", () => {
  it("①②③", async () => {
    const vor = await aufnahme(); const ff = await alle();
    await db.exec(MIG); const nach = await aufnahme();
    for (const [i, s] of vor.entries()) for (const k of Object.keys(s)) expect(nach[i][k], `${i}/${k}`).toEqual(s[k]);
    expect(vor[0]["platz/" + KONTEN.find((k) => k.drole === "chefin").id]).not.toEqual(vor[1]["platz/" + KONTEN.find((k) => k.drole === "chefin").id]);   // la règle du profil actif change bien le texte
    expect(new Set(KONTEN.map((k) => JSON.stringify(vor[0]["platz/" + k.id]))).size).toBe(KONTEN.length);
    expect(vor[0]["zeilen/" + KONTEN.find((k) => k.drole === "chefin").id].length).toBe(2);   // la sienne et celle sans compte, jamais celle d'un autre
    const einmal = await alle(); await db.exec(MIG); expect(await alle()).toBe(einmal);
    for (let r = 0; r < 2; r++) { await db.exec(INV); expect(await alle()).toBe(ff); }
    await db.exec("create or replace function public.planspiel_fassung_platz() returns text language sql stable security definer set search_path = '' as $$ select 'x' $$");
    await db.exec(MIG); expect((await q("select prosrc from pg_proc where proname = 'planspiel_fassung_platz'"))[0].prosrc).toBe(" select 'x' ");
  }, 300000);
});
