// ============================================================
//  HOTFIX 28.11.2026 — 20261128090000 : une ancienne fiche INACTIVE au même nom ne vide plus la part MA de
//  state:wa (« Plan gesendet ») sous read_from["ma:homonym_kein_namensrueckfall"] = "an".
//   ① avant le hotfix (433730 seul) : homonyme inactif → part vide (le défaut constaté en prod) ;
//   ② après : homonyme inactif → les marques au nom reviennent ;
//   ③ après : deux fiches ACTIVES au même nom → toujours vide (fail-closed inchangé) ; fonction fermée.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG_A22 = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433730_a22_restes_audit_droits.sql"), "utf8");
const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261128090000_hotfix_a22_homonym_nur_aktive.sql"), "utf8");
const WA = { "23.11-29.11.26_Anna Arndt": "2026-11-23T11:00:00.000Z", "23.11-29.11.26_Bernd Baum": "2026-11-23T11:00:00.000Z" };
let db;
async function teil(art, key, wert) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    const v = (await db.query("select public.app_state_ma_projektion($1, $2, $3::jsonb) p", [art, key, JSON.stringify(wert)])).rows[0].p;
    return typeof v === "string" ? JSON.parse(v) : v;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec(MIG_A22);
  await db.query("insert into public.mitarbeiter (name) values ('Anna Arndt'), ('Bernd Baum')");
  await db.query("insert into public.mitarbeiter (name, aktiv) values ('Anna  ARNDT', false)");
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await db.exec("set session_replication_role = origin");
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:homonym_kein_namensrueckfall":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
}, 600000);

describe("hotfix 28.11 · 20261128090000 · homonyme inactif", () => {
  it("① 433730 seul : une fiche inactive au même nom vide la part state:wa (défaut constaté)", async () => {
    expect(await teil("wkarte", "state:wa", WA)).toEqual({});
  });
  it("② hotfix : la fiche inactive ne compte plus, ses marques d'envoi reviennent", async () => {
    await db.exec(MIG);
    expect(Object.keys(await teil("wkarte", "state:wa", WA))).toEqual(["23.11-29.11.26_Anna Arndt"]);
  });
  it("③ hotfix : deux fiches ACTIVES au même nom → toujours vide ; fonction fermée ; rejouable", async () => {
    await db.exec(MIG);
    const id = (await db.query("insert into public.mitarbeiter (name) values ('anna arndt') returning id")).rows[0].id;
    expect(await teil("wkarte", "state:wa", WA)).toEqual({});
    await db.query("update public.mitarbeiter set deleted_at = now() where id = $1", [id]);
    expect(Object.keys(await teil("wkarte", "state:wa", WA))).toEqual(["23.11-29.11.26_Anna Arndt"]);
    const x = (await db.query(`select bool_or(has_function_privilege(r, 'public.app_state_a22_name_ok(text)', 'EXECUTE')) e
      from unnest(array['anon','authenticated']) r`)).rows[0].e;
    expect(x).toBe(false);
  });
});
