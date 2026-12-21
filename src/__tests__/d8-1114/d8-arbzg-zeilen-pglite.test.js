// ============================================================
//  D8 (14.11.2026, A.mig) — migration 20261113433110 : ArbZG serveur relu sur
//  schicht_zeilen.gemeldet_mitarbeiter_id SOUS read_from["d8:arbzg_zeilen"] = "an" (AUS = aujourd'hui).
//  Deux verrous pour un refus : planung:arbzg_streng = an ET d8:arbzg_zeilen = an.
//  ① AUS : arbzg_tag_befund = SANS la migration (lignes de plan ignorées ; zuweisungen comptées) ;
//  ② d8:arbzg_zeilen = an : le befund voit les lignes de plan (tag_plafond) ; storniert ignorée ;
//  ③ porte schicht_zeilen (client, différée) : refus P0001 SEULEMENT si les deux clés sont an ;
//     service_role et josan.intern passent ; planung:arbzg_streng aus → rien, même avec d8:arbzg_zeilen an ;
//  ④ porte schichten (arbzg_schicht_tor) : allonger une Schicht d'un MA inscrit → P0001 sous les deux clés ;
//  ⑤ droits : d8_arbzg_zeilen() anon/authenticated → 42501, arbzg_zeile_tor exécutable par personne ; rejouée : identique.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433110_d8_arbzg_schicht_zeilen.sql";
const MA = "00000000-0000-4000-8000-0000000d8001";
const BAU = "00000000-0000-4000-8000-0000000d8b01";
const S1 = "00000000-0000-4000-8000-0000000d8511";
const S2 = "00000000-0000-4000-8000-0000000d8512";
const ZW = "00000000-0000-4000-8000-0000000d8211";
const TAG = "2026-12-07";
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
  await db.exec("commit");
  return db;
}
const schalter = (db, cle, an) => (an
  ? db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an')) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [cle])
  : db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [cle]));
const alleAus = async (db) => { for (const k of ["planung:arbzg_streng", "d8:arbzg_zeilen", "d8:ohne_zuweisungen"]) await schalter(db, k, false); };

/** Décor : deux Schichten le TAG (06–12 et 13–19 = 12 h brutes > plafond) ; « zeile » : S1 a une ligne gemeldet (S2 aussi
 *  si beide) ; « zw » : une zuweisung sur S1 et S2. status de S2 au choix. */
async function decor(db, art, { beide = true, s2status = "geplant" } = {}) {
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.query("delete from public.zuweisungen where schicht_id in ($1, $2)", [S1, S2]);
  await db.query("delete from public.schicht_zeilen where schicht_id in ($1, $2)", [S1, S2]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status, von, bis) values ($1, $2, $3, 'geplant', '06:00', '12:00') on conflict (id) do update set status = 'geplant', von = '06:00', bis = '12:00'", [S1, BAU, TAG]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status, von, bis) values ($1, $2, $3, $4, '13:00', '19:00') on conflict (id) do update set status = excluded.status, von = '13:00', bis = '19:00'", [S2, BAU, TAG, s2status]);
  if (art === "zeile") {
    await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_mitarbeiter_id) values ($1, 0, $2)", [S1, MA]);
    if (beide) await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_mitarbeiter_id) values ($1, 0, $2)", [S2, MA]);
  }
  if (art === "zw") {
    await db.query("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status) values ($1, $2, $3, 'offen')", [ZW, S1, MA]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id, status) values ($1, $2, 'offen')", [S2, MA]);
  }
  await db.exec("commit");
}
const befund = async (db) => (await db.query("select public.arbzg_tag_befund($1, $2) b", [MA, TAG])).rows[0].b;
/** Un geste client dans une transaction (portes différées : jugées au commit) ; rend "ok" ou le sqlstate. */
async function geste(db, sql, args, claims = CLIENT, intern = false) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true), set_config('josan.intern', $2, true)", [claims, intern ? "on" : ""]);
    await db.query(sql, args);
    await db.exec("commit");
    return "ok";
  } catch (e) { try { await db.exec("rollback"); } catch { /* déjà close */ } return e.code; }
}
const zeileS2 = (db, claims, intern) => geste(db, "insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_mitarbeiter_id) values ($1, 0, $2)", [S2, MA], claims, intern);

describe("D8 433110 · ArbZG serveur sur schicht_zeilen, sous AUS", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG)), "433110 est dans l'arbre").toBe(true);
    ohne = await welt([MIG]); mit = await welt([]);
  }, 600000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① AUS : arbzg_tag_befund = SANS la migration", async () => {
    await alleAus(mit);
    for (const db of [ohne, mit]) {
      await decor(db, "zeile"); expect(await befund(db), "lignes de plan").toEqual([]);
      await decor(db, "zw"); expect(await befund(db), "zuweisungen").toEqual(["tag_plafond"]);
      await decor(db, "rien"); expect(await befund(db), "rien").toEqual([]);
    }
  }, 120000);

  it("② d8:arbzg_zeilen = an : le befund voit les lignes de plan ; une Schicht storniert ne compte pas", async () => {
    await schalter(mit, "d8:arbzg_zeilen", true);
    await decor(mit, "zeile"); expect(await befund(mit)).toEqual(["tag_plafond"]);
    await decor(mit, "zeile", { s2status: "storniert" }); expect(await befund(mit)).toEqual([]);
    await schalter(mit, "d8:ohne_zuweisungen", true);
    await decor(mit, "zw"); expect(await befund(mit), "ohne = an : zuweisungen ignorées").toEqual([]);
    await alleAus(mit);
  }, 120000);

  it("③ porte schicht_zeilen : refus seulement sous les DEUX clés ; service_role et josan.intern passent", async () => {
    const essai = async (streng, zeilen) => {
      await alleAus(mit);
      if (streng) await schalter(mit, "planung:arbzg_streng", true);
      if (zeilen) await schalter(mit, "d8:arbzg_zeilen", true);
      await decor(mit, "zeile", { beide: false });
      return zeileS2(mit);
    };
    expect(await essai(false, false)).toBe("ok");
    expect(await essai(false, true), "streng aus : rien").toBe("ok");
    expect(await essai(true, false), "zeilen aus : rien (comme aujourd'hui)").toBe("ok");
    expect(await essai(true, true)).toBe("P0001");
    await decor(mit, "zeile", { beide: false }); expect(await zeileS2(mit, SERVICE)).toBe("ok");
    await decor(mit, "zeile", { beide: false }); expect(await zeileS2(mit, CLIENT, true)).toBe("ok");
    await alleAus(mit);
  }, 120000);

  it("④ porte schichten : allonger la Schicht d'un MA inscrit → P0001 sous les deux clés, ok sinon", async () => {
    const allonger = () => geste(mit, "update public.schichten set bis = '19:30' where id = $1", [S2]);
    await alleAus(mit);
    await decor(mit, "zeile"); await schalter(mit, "planung:arbzg_streng", true);
    expect(await allonger(), "zeilen aus").toBe("ok");
    await decor(mit, "zeile"); await schalter(mit, "d8:arbzg_zeilen", true);
    expect(await allonger(), "deux clés").toBe("P0001");
    await alleAus(mit);
    await decor(mit, "zeile");
    expect(await allonger(), "streng aus").toBe("ok");
  }, 120000);

  it("⑤ droits et rejeu", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      await mit.exec(`set role ${rolle}`);
      const e = await mit.query("select public.d8_arbzg_zeilen()").then(() => "ok", (x) => x.code);
      await mit.exec("reset role");
      expect(e, rolle).toBe("42501");
    }
    for (const rolle of ["anon", "authenticated", "service_role"]) {
      const d = (await mit.query("select has_function_privilege($1, 'public.arbzg_zeile_tor()', 'execute') d", [rolle])).rows[0].d;
      expect(d, `${rolle} arbzg_zeile_tor`).toBe(false);
    }
    const md5 = async () => (await mit.query("select string_agg(md5(prosrc), ',' order by proname) m from pg_proc where proname in ('d8_arbzg_zeilen','arbzg_tag_befund','arbzg_schicht_tor','arbzg_zeile_tor')")).rows[0].m
      + (await mit.query("select count(*)::int n from pg_trigger where tgname = 'arbzg_zeile_tor'")).rows[0].n;
    const vor = await md5();
    await spielen(mit, MIG);
    expect(await md5()).toBe(vor);
    expect(vor.endsWith("1")).toBe(true);
  }, 120000);
});
