// ============================================================
//  A.mig · 14.11.2026 · train 42 · A22 — 20261113433730 : homonymes, plus de repli par le nom quand deux fiches
//  portent ce nom (part MA de state:nichtkonformitaeten et des cartes « <tag>_<nom> »),
//  sous read_from["ma:homonym_kein_namensrueckfall"] = "an".
//   ① AUS : avec un homonyme, la session MA lit la NK et la clé conf « <tag>_<nom> » de l'autre (comme aujourd'hui) ;
//   ② AN : homonyme → part vide (sauf l'explication à SA maId) ; nom unique → rien ne change ;
//   ③ rejeu : une greffe par corps ; fonction neuve fermée.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433730_a22_restes_audit_droits.sql"), "utf8");
const CONF = { "09.11-15.11.26_Anna Arndt": { schichten: { "b0:t1:p0": "ok" } }, "09.11-15.11.26_Bernd Baum": { schichten: {} } };
const NK = [
  { id: "nk-1", titel: "Absperrung fehlt", erfasstVon: "Anna Arndt", erfasstAm: "2026-11-10T08:00:00Z" },
  { id: "nk-2", titel: "Schild verdreht", erfasstVon: "Bernd Baum", erfasstAm: "2026-11-10T09:00:00Z",
    erklaerungen: [{ maId: "anna-a", name: "Anna Arndt", text: "War so" }] },
];
let db, homonym;
const schalter = (an) => an
  ? db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:homonym_kein_namensrueckfall":"an"}'::jsonb)
      on conflict (key) do update set value = public.app_config.value || excluded.value`)
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");
async function teil(art, key, wert) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.ma.sub, role: "authenticated" })]);
    const v = (await db.query("select public.app_state_ma_projektion($1, $2, $3::jsonb) p", [art, key, JSON.stringify(wert)])).rows[0].p;
    return typeof v === "string" ? JSON.parse(v) : v;
  } finally { await db.exec("rollback"); }
}
const homonymSetzen = async (ja) => {
  if (ja && !homonym) homonym = (await db.query("insert into public.mitarbeiter (name) values ('Anna  ARNDT') returning id")).rows[0].id;
  if (!ja && homonym) { await db.query("update public.mitarbeiter set deleted_at = now() where id = $1", [homonym]); homonym = null; }
};

beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("insert into public.mitarbeiter (name) values ('Anna Arndt'), ('Bernd Baum')");
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('app:stammdaten', $1, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bernd-b", name: "Bernd Baum" }] })]);
  await db.exec("set session_replication_role = origin");
}, 600000);

describe("A22 · 433730 · homonymes sans repli par le nom", () => {
  it("① AUS : avec un homonyme, la part rend les entrées au nom (comme aujourd'hui)", async () => {
    await schalter(false); await homonymSetzen(true);
    expect(Object.keys(await teil("wkarte", "state:conf", CONF))).toEqual(["09.11-15.11.26_Anna Arndt"]);
    expect((await teil("nichtkonformitaeten", "state:nichtkonformitaeten", NK)).map((n) => n.id)).toEqual(["nk-1", "nk-2"]);
  });
  it("② AN : homonyme → rien au nom (l'explication à sa maId reste) ; nom unique → inchangé", async () => {
    await schalter(true); await homonymSetzen(true);
    expect(await teil("wkarte", "state:conf", CONF)).toEqual({});
    const nk = await teil("nichtkonformitaeten", "state:nichtkonformitaeten", NK);
    expect(nk.map((n) => n.id)).toEqual(["nk-2"]);
    expect(nk[0].erklaerungen.map((e) => e.text)).toEqual(["War so"]);
    await homonymSetzen(false);
    expect(Object.keys(await teil("wkarte", "state:conf", CONF))).toEqual(["09.11-15.11.26_Anna Arndt"]);
    expect((await teil("nichtkonformitaeten", "state:nichtkonformitaeten", NK)).map((n) => n.id)).toEqual(["nk-1", "nk-2"]);
    await schalter(false);
  });
  it("③ rejeu : une greffe par corps ; fonction neuve fermée", async () => {
    await db.exec(MIG);
    for (const f of ["public.app_state_ma_kvd_nk_sicht(jsonb,text,text)", "public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)"]) {
      const d = (await db.query("select pg_get_functiondef($1::regprocedure) d", [f])).rows[0].d;
      expect(d.split("433730 A22").length - 1, f).toBe(1);
    }
    const x = (await db.query(`select bool_or(has_function_privilege(r, 'public.app_state_a22_name_ok(text)', 'EXECUTE')) e
      from unnest(array['anon','authenticated']) r`)).rows[0].e;
    expect(x).toBe(false);
    await schalter(true); await homonymSetzen(true);
    expect(await teil("wkarte", "state:conf", CONF)).toEqual({});
    await schalter(false);
  });
});
