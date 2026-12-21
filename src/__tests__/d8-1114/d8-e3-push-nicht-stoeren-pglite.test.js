// ============================================================
//  D8 étape 3 ③ (14.11.2026, A.mig) — migration 20261113433080 : push_nicht_stoeren_lage
//  ne lit plus zuweisungen SOUS read_from["d8:ohne_zuweisungen"] = "an" (AUS = aujourd'hui).
//  ① AUS : même réponse que SANS la migration, avec une zuweisung seule sur une Schicht en cours (im_dienst = vrai) ;
//  ② AN : la zuweisung seule ne compte plus (im_dienst = faux) ; une ligne schicht_zeilen compte toujours ;
//  ③ zuweisungen VIDE (la prod) : AN = AUS = sans la migration ;
//  ④ rejouée : identique.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433080_d8_e3_push_nicht_stoeren_ohne_zuweisungen.sql";
const USER = "00000000-0000-4000-8000-0000000d8a01";
const MA = "00000000-0000-4000-8000-0000000d8001";
const BAU = "00000000-0000-4000-8000-0000000d8b01";
const SCH = "00000000-0000-4000-8000-0000000d8501";
const ZW = "00000000-0000-4000-8000-0000000d8201";
const NOTI = "00000000-0000-4000-8000-0000000d8c01";

async function welt(ohne) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.query("insert into auth.users (id, email) values ($1, 'd8@d8.test') on conflict do nothing", [USER]);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'D8 Anna') on conflict do nothing", [MA]);
  await db.query("insert into public.profiles (id, email, role, mitarbeiter_uuid) values ($1, 'd8@d8.test', 'mitarbeiter', $2) on conflict (id) do update set mitarbeiter_uuid = excluded.mitarbeiter_uuid", [USER, MA]);
  await db.query("insert into public.ma_nicht_stoeren (profile_id, an) values ($1, true) on conflict (profile_id) do update set an = true", [USER]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'D8 Bau') on conflict do nothing", [BAU]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status, von, bis) values ($1, $2, (now() at time zone 'Europe/Berlin')::date, 'geplant', '00:00', '23:59')", [SCH, BAU]);
  await db.query("insert into public.notifications (id, empfaenger_id, typ, titel) values ($1, $2, 'info', 'D8')", [NOTI, USER]);
  await db.exec("commit");
  return db;
}
const schalter = (db, an) => (an
  ? db.query("insert into public.app_config (key, value) values ('read_from', '{\"d8:ohne_zuweisungen\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value")
  : db.query("update public.app_config set value = value - 'd8:ohne_zuweisungen' where key = 'read_from'"));
/** Décor : « zw » = une zuweisung offen seule ; « zeile » = une ligne schicht_zeilen seule ; « rien ». */
async function decor(db, art) {
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.query("delete from public.zuweisungen where schicht_id = $1", [SCH]);
  await db.query("delete from public.schicht_zeilen where schicht_id = $1", [SCH]);
  if (art === "zw") await db.query("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status) values ($1, $2, $3, 'offen')", [ZW, SCH, MA]);
  if (art === "zeile") await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_mitarbeiter_id) values ($1, 0, $2)", [SCH, MA]);
  await db.exec("commit");
}
const imDienst = async (db) => (await db.query("select im_dienst from public.push_nicht_stoeren_lage($1::uuid[])", [[NOTI]])).rows[0].im_dienst;
const lauf = async (db, art) => { await decor(db, art); return imDienst(db); };

describe("D8 433080 · push_nicht_stoeren_lage sans zuweisungen, sous AUS", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG)), "433080 est dans l'arbre").toBe(true);
    ohne = await welt([MIG]); mit = await welt([]);
  }, 600000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① AUS : une zuweisung seule fait « en service », comme SANS la migration", async () => {
    await schalter(mit, false);
    expect(await lauf(ohne, "zw")).toBe(true);
    expect(await lauf(mit, "zw")).toBe(true);
  }, 120000);

  it("② AN : la zuweisung seule ne compte plus ; schicht_zeilen compte toujours", async () => {
    await schalter(mit, true);
    expect(await lauf(mit, "zw")).toBe(false);
    expect(await lauf(mit, "zeile")).toBe(true);
    await schalter(mit, false);
    expect(await lauf(mit, "zeile")).toBe(true);
  }, 120000);

  it("③ zuweisungen VIDE (la prod) : AN = AUS = sans la migration", async () => {
    const alt = await lauf(ohne, "rien");
    await schalter(mit, false);
    const aus = await lauf(mit, "rien");
    await schalter(mit, true);
    const an = await lauf(mit, "rien");
    await schalter(mit, false);
    expect(alt).toBe(false);
    expect(aus).toBe(alt);
    expect(an).toBe(alt);
  }, 120000);

  it("④ la migration rejouée ne change rien", async () => {
    const md5 = async () => (await mit.query("select md5(prosrc) m from pg_proc where proname = 'push_nicht_stoeren_lage'")).rows[0].m;
    const vor = await md5();
    await spielen(mit, MIG);
    expect(await md5()).toBe(vor);
  }, 120000);
});
