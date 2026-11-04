// ============================================================
//  W4 STORAGE (27.10.2026) — kv_dateien_stand (migration 20261027104400) sur
//  PGlite, avec la doublure du schéma `storage` du banc Stufe D :
//   ① l'empreinte serveur = sha256 des octets UTF-8 de la valeur (celle que
//     calcule le client, lib/dateienSpeicher.js) ; remplissage initial ;
//   ② le déclencheur suit TOUTE écriture — y compris l'upsert qui ne change
//     pas la version (le défaut de Stufe D) — et l'effacement de la ligne ;
//   ③ lire une empreinte = lire la clé app_state = lire l'objet du bucket,
//     rôle par rôle, matrice de lecture armée comprise ;
//   ④ personne n'écrit la table à la main ; anon : rien ; un Mitarbeiter qui
//     dépose SON fichier tient l'empreinte, celui qui réécrit le fichier d'un
//     autre est refusé (trg_15_app_state_ma_eigene, W4 RLS-Schreiben) sans la toucher.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261027104400_w4_dateien_stand.sql";
const BUCKET = "20261027030000_dateien_storage_bucket.sql";
const MA = "00000000-0000-4000-8000-00000000e0a1";
const LOHN = "00000000-0000-4000-8000-00000000e0a2";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
async function als(rolle, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub, user_role: rolle, user_roles: [rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const zahl = (rolle, sub, sql, k) => als(rolle, sub, async () => (await q(sql, [k])).length);
const kvL = (r, s, k) => zahl(r, s, "select key from public.app_state where key = $1", k);
const standL = (r, s, k) => zahl(r, s, "select key from public.kv_dateien_stand where key = $1", k);
const objL = (r, s, k) => zahl(r, s, "select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", k);
const stand = async (k) => (await q("select version::int, sha256, bytes from public.kv_dateien_stand where key = $1", [k]))[0] || null;

const ALT = JSON.stringify({ name: "ä.pdf", data: "data:application/pdf;base64,JVBERi0=" });
const KEYS = ["file:s1", "foto:s2", "foto:d:anna@probe.test", "demo:file:s3", "file:geheim2"];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  expect(migrationsListe()).toContain(NEU);
  // Une ligne d'AVANT la migration : le remplissage initial doit la prendre.
  for (const f of migrationsListe()) {
    if (f === NEU) await q("insert into public.app_state (key, value, version) values ('file:vorher', $1, 7)", [ALT]);
    await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec(`
    create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false,
      file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
      name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon;
    grant select, insert, update, delete on storage.objects to authenticated;
  `);
  await spielen(db, BUCKET);
  await spielen(db, NEU);   // rejouée : idempotente
  await db.exec(`
    insert into auth.users (id, email) values ('${MA}', 'ma-e@test'), ('${LOHN}', 'lohn-e@test');
    insert into public.profiles (id, email, role, drole) values
      ('${MA}', 'ma-e@test', 'mitarbeiter', null), ('${LOHN}', 'lohn-e@test', 'dispo', 'lohn');
  `);
  for (const k of KEYS) {
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do nothing", [k, ALT]);
    await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1)", [k]);
  }
  await q("insert into public.app_state (key, value) values ('state:anders', '1') on conflict (key) do nothing");
  // S1 (03.11.2026, 20261103180290 EIN) : la session MA ne lit que SES fichiers — les pièces du banc
  // sont les siennes (le dépôt réel les inscrit à app_state_ma_dateiautor).
  for (const k of KEYS.filter((x) => /^(demo:)?file:/.test(x)))
    await q("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2) on conflict do nothing", [k, MA]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · kv_dateien_stand", () => {
  it("① empreinte = sha256 UTF-8 de la valeur ; la ligne d'avant la migration est remplie", async () => {
    expect(await stand("file:vorher")).toEqual({ version: 7, sha256: sha(ALT), bytes: new TextEncoder().encode(ALT).length });
    expect((await stand("file:s1")).sha256).toBe(sha(ALT));
    expect(await stand("state:anders")).toBe(null);
  });
  it("② l'upsert qui garde la version change l'empreinte ; le CAS aussi ; null ; l'effacement de la ligne", async () => {
    const neu = JSON.stringify({ name: "b.pdf", data: "data:application/pdf;base64,QUJD" });
    const v0 = (await stand("file:s1")).version;
    await q("insert into public.app_state (key, value) values ('file:s1', $1) on conflict (key) do update set value = excluded.value", [neu]);
    expect(await stand("file:s1")).toMatchObject({ version: v0, sha256: sha(neu) });
    await q("update public.app_state set value = $1, version = version + 1 where key = 'file:s1'", [ALT]);
    expect(await stand("file:s1")).toMatchObject({ version: v0 + 1, sha256: sha(ALT) });
    await q("update public.app_state set value = 'null' where key = 'file:s1'");
    expect((await stand("file:s1")).sha256).toBe(sha("null"));
    await q("update public.app_state set value = null where key = 'file:s1'");
    expect((await stand("file:s1")).sha256).toBe(null);
    await q("delete from public.app_state where key = 'file:vorher'");
    expect(await stand("file:vorher")).toBe(null);
  });
  it("③ lire l'empreinte = lire la clé = lire l'objet, rôle par rôle", async () => {
    for (const [r, s] of [["mitarbeiter", MA], ["lohn", LOHN]]) {
      for (const k of KEYS) {
        const kv = await kvL(r, s, k);
        expect(await standL(r, s, k), `${r} ${k}`).toBe(kv);
        expect(await objL(r, s, k), `${r} ${k}`).toBe(kv);
      }
    }
    expect(await standL("mitarbeiter", MA, "foto:s2")).toBe(1);
  });
  it("③ la matrice de lecture arme file:geheim2 : empreinte, clé et objet se ferment ensemble", async () => {
    await db.exec(`insert into public.app_state_lesematrix (grundschluessel, permission, scharf)
                   values ('file:geheim2', 'lohn.select', true)`);
    for (const f of [kvL, standL, objL]) {
      expect(await f("mitarbeiter", MA, "file:geheim2")).toBe(0);
      expect(await f("lohn", LOHN, "file:geheim2")).toBe(1);
    }
    await db.exec("delete from public.app_state_lesematrix where grundschluessel = 'file:geheim2'");
    expect(await standL("mitarbeiter", MA, "file:geheim2")).toBe(1);
  });
  it("④ authenticated n'écrit pas la table ; anon ne lit rien", async () => {
    const e = await als("mitarbeiter", MA, () => fehler(q("insert into public.kv_dateien_stand (key, sha256) values ('file:faux', 'x')")));
    expect(e).toMatch(/permission denied/);
    const u = await als("mitarbeiter", MA, () => fehler(q("update public.kv_dateien_stand set sha256 = 'x'")));
    expect(u).toMatch(/permission denied/);
    await db.exec("set role anon");
    try { expect(await fehler(q("select * from public.kv_dateien_stand"))).toMatch(/permission denied/); }
    finally { await db.exec("reset role"); }
  });
  it("④ un Mitarbeiter (RLS) dépose SON fichier neuf puis le réécrit : l'empreinte suit (SECURITY DEFINER)", async () => {
    const neu = JSON.stringify({ name: "ma.jpg", data: "data:image/jpeg;base64,MA" });
    const neu2 = JSON.stringify({ name: "ma.jpg", data: "data:image/jpeg;base64,MA2" });
    await als("mitarbeiter", MA, () => q("insert into public.app_state (key, value) values ('file:ma-eigen', $1)", [neu]));
    expect((await stand("file:ma-eigen")).sha256).toBe(sha(neu));
    await als("mitarbeiter", MA, () => q("update public.app_state set value = $1 where key = 'file:ma-eigen'", [neu2]));
    expect((await stand("file:ma-eigen")).sha256).toBe(sha(neu2));
  });
  it("④ un Mitarbeiter qui réécrit le fichier d'un AUTRE : refus 42501 (trg_15), empreinte inchangée", async () => {
    const vorher = await stand("foto:s2");
    const e = await als("mitarbeiter", MA, () =>
      fehler(q("update public.app_state set value = $1 where key = 'foto:s2'", [JSON.stringify("data:image/jpeg;base64,FREMD")])));
    expect(e).toMatch(/Keine Berechtigung|fremde/);
    expect(await stand("foto:s2")).toEqual(vorher);
  });
});

describe("W4 · registre des sources", () => {
  it("DATEIEN_QUELLE cite ses migrations et le code qui lit l'empreinte", async () => {
    const { DATEIEN_QUELLE } = await import("../../data/quellenRegister.js");
    for (const m of DATEIEN_QUELLE.migrationen) expect(fs.existsSync("supabase/migrations/" + m), m).toBe(true);
    for (const c of DATEIEN_QUELLE.code) expect(fs.readFileSync(c.datei, "utf8")).toMatch(new RegExp(c.muster));
  });
});
