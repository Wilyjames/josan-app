// ============================================================
//  D8 étape 6 (14.11.2026, A.mig) — migration 20261113433090 : zuweisungen à l'arrêt pour les
//  clients SOUS read_from["d8:zuweisungen_zu"] = "an" (AUS = aujourd'hui).
//  ① AUS : un client écrit zuweisungen comme SANS la migration (insert, update, delete) ;
//  ② AN : client → 42501 (insert, update, delete) ; service_role et session sans JWT passent ;
//  ③ d8_zuweisungen_zu() et la garde : anon et authenticated → 42501 ; rejouée : identique ;
//  ④ écritures INDUITES (relecture s-droits37 …iujt) : sous AN, un client modifie (version) et supprime
//     une Schicht qui a une zuweisung, quelle que soit d8:ohne_zuweisungen (trg_50 / cascade FK passent).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433090_d8_e6_zuweisungen_zu.sql";
const MA = "00000000-0000-4000-8000-0000000d8001";
const BAU = "00000000-0000-4000-8000-0000000d8b01";
const SCH = "00000000-0000-4000-8000-0000000d8501";
const ZW = "00000000-0000-4000-8000-0000000d8209";
const CLIENT = '{"role":"authenticated","sub":"00000000-0000-4000-8000-0000000d8a01"}';
const SERVICE = '{"role":"service_role"}';

async function welt(ohne) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'D8 Anna') on conflict do nothing", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'D8 Bau') on conflict do nothing", [BAU]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status) values ($1, $2, '2026-12-01', 'geplant') on conflict do nothing", [SCH, BAU]);
  await db.exec("commit");
  return db;
}
const schalter = (db, an) => (an
  ? db.query("insert into public.app_config (key, value) values ('read_from', '{\"d8:zuweisungen_zu\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value")
  : db.query("update public.app_config set value = value - 'd8:zuweisungen_zu' where key = 'read_from'"));

/** Un geste dans une transaction, sous des claims donnés ; rend "ok" ou le sqlstate. */
async function geste(db, claims, op) {
  const sql = {
    ins: ["insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status) values ($1, $2, $3, 'offen')", [ZW, SCH, MA]],
    upd: ["update public.zuweisungen set aktuelle_schicht_version = coalesce(aktuelle_schicht_version, 0) + 1 where id = $1", [ZW]],
    del: ["delete from public.zuweisungen where id = $1", [ZW]],
  }[op];
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true), set_config('josan.intern', 'on', true)", [claims]);
    await db.query(sql[0], sql[1]);
    await db.exec("commit");
    return "ok";
  } catch (e) {
    await db.exec("rollback");
    return e.code;
  }
}
const zeilen = async (db) => (await db.query("select count(*)::int n from public.zuweisungen where id = $1", [ZW])).rows[0].n;

describe("D8 433090 · zuweisungen à l'arrêt pour les clients, sous AUS", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG)), "433090 est dans l'arbre").toBe(true);
    ohne = await welt([MIG]); mit = await welt([]);
  }, 600000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① AUS : un client écrit zuweisungen comme SANS la migration", async () => {
    await schalter(mit, false);
    for (const db of [ohne, mit]) {
      expect([await geste(db, CLIENT, "ins"), await zeilen(db)]).toEqual(["ok", 1]);
      expect(await geste(db, CLIENT, "upd")).toBe("ok");
      expect([await geste(db, CLIENT, "del"), await zeilen(db)]).toEqual(["ok", 0]);
    }
  }, 120000);

  it("② AN : client → 42501 ; service_role et sans JWT passent", async () => {
    await schalter(mit, true);
    expect([await geste(mit, CLIENT, "ins"), await zeilen(mit)]).toEqual(["42501", 0]);
    expect([await geste(mit, SERVICE, "ins"), await zeilen(mit)]).toEqual(["ok", 1]);
    expect(await geste(mit, CLIENT, "upd")).toBe("42501");
    expect([await geste(mit, CLIENT, "del"), await zeilen(mit)]).toEqual(["42501", 1]);
    expect(await geste(mit, "", "upd")).toBe("ok");
    expect([await geste(mit, "", "del"), await zeilen(mit)]).toEqual(["ok", 0]);
    await schalter(mit, false);
    expect([await geste(mit, CLIENT, "ins"), await geste(mit, CLIENT, "del")]).toEqual(["ok", "ok"]);
  }, 120000);

  it("③ fonctions : anon et authenticated → 42501 ; la migration rejouée ne change rien", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      for (const f of ["public.d8_zuweisungen_zu()"]) {
        await mit.exec(`set role ${rolle}`);
        const e = await mit.query(`select ${f}`).then(() => "ok", (x) => x.code);
        await mit.exec("reset role");
        expect(e, `${rolle} ${f}`).toBe("42501");
      }
      const garde = (await mit.query("select has_function_privilege($1, 'public.d8_zuweisungen_zu_garde()', 'execute') d", [rolle])).rows[0].d;
      expect(garde, `${rolle} garde`).toBe(false);
    }
    const md5 = async () => (await mit.query("select string_agg(md5(prosrc), ',' order by proname) m from pg_proc where proname in ('d8_zuweisungen_zu','d8_zuweisungen_zu_garde')")).rows[0].m
      + (await mit.query("select count(*)::int n from pg_trigger where tgname = 'trg_000_d8_zu'")).rows[0].n;
    const vor = await md5();
    await spielen(mit, MIG);
    expect(await md5()).toBe(vor);
    expect(vor.endsWith("1")).toBe(true);
  }, 120000);

  it("④ écritures induites : sous AN, version +1 et delete d'une Schicht liée à une zuweisung passent", async () => {
    const SCH2 = "00000000-0000-4000-8000-0000000d8502", ZW2 = "00000000-0000-4000-8000-0000000d8202";
    const monde = async (zu, ohne) => {
      await mit.exec("begin"); await mit.exec("set local session_replication_role = replica");
      await mit.query("delete from public.zuweisungen where id = $1", [ZW2]);
      await mit.query("insert into public.schichten (id, baustelle_id, datum, status, version) values ($1, $2, '2026-12-02', 'geplant', 1) on conflict (id) do update set version = 1, status = 'geplant'", [SCH2, BAU]);
      await mit.query("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status) values ($1, $2, $3, 'offen')", [ZW2, SCH2, MA]);
      const v = {}; if (zu) v["d8:zuweisungen_zu"] = "an"; if (ohne) v["d8:ohne_zuweisungen"] = "an";
      await mit.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'd8:zuweisungen_zu' - 'd8:ohne_zuweisungen') || excluded.value", [JSON.stringify(v)]);
      await mit.exec("commit");
    };
    const client = async (sql) => {
      await mit.exec("begin");
      try { await mit.query("select set_config('request.jwt.claims', $1, true)", [CLIENT]); await mit.query(sql, [SCH2]); await mit.exec("rollback"); return "ok"; }
      catch (e) { await mit.exec("rollback"); return e.code; }
    };
    const r = {};
    for (const [n, zu, ohne] of [["AUS/AUS", false, false], ["zu AN / ohne AUS", true, false], ["zu AN / ohne AN", true, true]]) {
      await monde(zu, ohne);
      r[n] = [await client("update public.schichten set version = version + 1 where id = $1"), await client("delete from public.schichten where id = $1")];
    }
    expect(r).toEqual({ "AUS/AUS": ["ok", "ok"], "zu AN / ohne AUS": ["ok", "ok"], "zu AN / ohne AN": ["ok", "ok"] });
    // le geste DIRECT du client reste refusé sous AN
    expect(await client("delete from public.zuweisungen where schicht_id = $1")).toBe("42501");
    await schalter(mit, false);
    await mit.query("update public.app_config set value = value - 'd8:ohne_zuweisungen' where key = 'read_from'");
  }, 120000);
});
