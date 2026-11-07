// ============================================================
//  ZF-m4 (B.zf01, 07.11.2026) — Migration 20261107157500_zf_m4_ist_zeiten_ma_direktschreiben_zu.
//  Le MA ne PATCHe plus ist_zeiten par REST (INSERT/UPDATE « propre ligne ») ; il lit toujours SA ligne ;
//  le miroir kvs_ist écrit toujours. ROUGE sans la migration. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261107157500_zf_m4_ist_zeiten_ma_direktschreiben_zu.sql";
const EMRE = "00000000-0000-4000-8000-0000000a0301";
const MA_UUID = "00000000-0000-4000-8000-0000000a0399";
const K = "KW45_0_2_0";

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== MIGRATION) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q("insert into auth.users (id, email) values ($1, 'emre@zfm4.test')", [EMRE]);
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Emre Test', 'm02')", [MA_UUID]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'emre@zfm4.test', 'mitarbeiter', 'm02', 'Emre Test')", [EMRE]);
  // la ligne de SA case, posée par le miroir (comme en production)
  await q("select public.kvs_ist(null, $1, 7, 'state:ist')", [JSON.stringify({ [K]: { von: "07:10", bis: "15:45", st: "offen", maId: "m02", name: "Emre Test" } })]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: e.code || String(e.message || e) }; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  };
  return { db, q, als };
}

let A, OHNE;
beforeAll(async () => { [A, OHNE] = await Promise.all([bauen(true), bauen(false)]); }, 600000);
afterAll(async () => { if (A) await A.db.close(); if (OHNE) await OHNE.db.close(); });

const patch = (B) => B.als(EMRE, () => B.q("update public.ist_zeiten set status = 'ok', kv_version = 1000000000 where source_key = $1 returning id", ["state:ist|" + K]));
const einfuegen = (B) => B.als(EMRE, () => B.q(`insert into public.ist_zeiten (woche_tag, block_idx, tag_idx, pos_idx, mitarbeiter_id, ma_name, von, bis, status)
  values ('KW45', 0, 3, 0, $1, 'Emre Test', '07:00', '19:00', 'ok') returning id`, [MA_UUID]));
const status = async (B) => (await B.q("select status::text as s, kv_version from public.ist_zeiten where source_key = $1", ["state:ist|" + K]))[0];

describe("ZF-m4 · ist_zeiten : le MA n'écrit plus en direct", () => {
  it("témoin : le miroir a posé la ligne du MA, avec sa personne", async () => {
    expect((await A.q("select mitarbeiter_id from public.ist_zeiten where source_key = $1", ["state:ist|" + K]))[0].mitarbeiter_id).toBe(MA_UUID);
  });
  it("ROUGE sans la migration : le MA se libère lui-même par PATCH (status ok, kv_version figée)", async () => {
    const r = await patch(OHNE);
    expect(Array.isArray(r) && r.length).toBe(1);
    expect((await status(OHNE)).s).toBe("ok");
  });
  it("avec la migration : le même PATCH ne touche aucune ligne, la ligne reste « offen »", async () => {
    const r = await patch(A);
    expect(Array.isArray(r) ? r.length : 0).toBe(0);
    expect((await status(A)).s).toBe("offen");
  });
  it("avec la migration : INSERT direct refusé (42501)", async () => {
    expect(await einfuegen(A)).toEqual({ fehler: "42501" });
  });
  it("ROUGE sans la migration : INSERT direct accepté", async () => {
    const r = await einfuegen(OHNE);
    expect(Array.isArray(r) && r.length).toBe(1);
  });
  it("le MA LIT toujours sa ligne", async () => {
    const r = await A.als(EMRE, () => A.q("select status::text as s from public.ist_zeiten where source_key = $1", ["state:ist|" + K]));
    expect(r.length).toBe(1);
  });
  it("le miroir écrit toujours (SECURITY DEFINER)", async () => {
    await A.q("select public.kvs_ist(null, $1, 8, 'state:ist')", [JSON.stringify({ [K]: { von: "07:10", bis: "16:00", st: "offen", maId: "m02", name: "Emre Test" } })]);
    expect((await A.q("select bis from public.ist_zeiten where source_key = $1", ["state:ist|" + K]))[0].bis).toBe("16:00");
  });
});
