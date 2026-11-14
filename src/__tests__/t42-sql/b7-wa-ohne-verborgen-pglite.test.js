// ============================================================
//  A.mig · 14.11.2026 · train 42 · B7 — 20261113433650 : state:wa_ohne cachée à la session MA
//  par app_state_ma_verborgen, sous read_from["ma:wa_ohne_verbergen"] = "an".
//   ① AUS : verborgen(state:wa_ohne) = false pour tous (comme avant) ;
//   ② AN : true pour la session MA, false pour un profil Dispo ; une autre clé ne change pas ;
//   ③ rejeu : une seule greffe ; la fonction reste fermée (ni anon ni authenticated).
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433650_b7_wa_ohne_ma_verborgen.sql"), "utf8");
let db;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:wa_ohne_verbergen":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'ma:wa_ohne_verbergen' where key = 'read_from'");
async function verborgen(wer, key) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    return (await db.query("select public.app_state_ma_verborgen($1) v", [key])).rows[0].v;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, version) values ('state:wa_ohne', '{"liste": []}'::jsonb, 1) on conflict (key) do nothing`);
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("B7 · 433650 · state:wa_ohne cachée au MA", () => {
  it("① AUS : rien ne change", async () => {
    await schalter(false);
    expect(await verborgen("ma", "state:wa_ohne")).toBe(false);
    expect(await verborgen("chefin", "state:wa_ohne")).toBe(false);
  });
  it("② AN : cachée pour la session MA seulement ; state:wa inchangée", async () => {
    const vorWa = await verborgen("ma", "state:wa");
    await schalter(true);
    expect(await verborgen("ma", "state:wa_ohne")).toBe(true);
    expect(await verborgen("chefin", "state:wa_ohne")).toBe(false);
    expect(await verborgen("ma", "state:wa")).toBe(vorWa);
    await schalter(false);
  });
  it("③ rejeu : une seule greffe ; fonction fermée", async () => {
    await db.exec(MIG);
    const d = (await db.query("select pg_get_functiondef('public.app_state_ma_verborgen(text)'::regprocedure) d")).rows[0].d;
    expect(d.split("433650 B7").length - 1).toBe(1);
    const x = (await db.query(`select r, has_function_privilege(r, 'public.app_state_ma_verborgen(text)', 'EXECUTE') e
      from unnest(array['anon','authenticated']) r order by 1`)).rows.map((z) => [z.r, z.e]);
    expect(x).toEqual([["anon", false], ["authenticated", false]]);
  });
});
