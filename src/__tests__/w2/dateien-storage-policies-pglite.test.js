// ============================================================
//  W2 STUFE D — les policies du bucket `kv-dateien` (migration
//  20261027030000), jouées sur PGlite avec une doublure du schéma `storage`.
//   ① sans schéma storage, la migration passe et ne pose que ses fonctions ;
//   ② avec : bucket PRIVÉ, JSON seulement, 8 Mo ;
//   ③ LIRE un objet = lire la clé app_state du même nom, rôle par rôle, y
//     compris quand la matrice de lecture arme une clé ;
//   ④ ÉCRIRE : file:/foto: comme app_state ; toute autre clé, tout autre
//     bucket : refusé ; aucune policy DELETE ; anon : rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261027030000_dateien_storage_bucket.sql";
const MA = "00000000-0000-4000-8000-00000000d0a1";
const LOHN = "00000000-0000-4000-8000-00000000d0a2";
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
const kvLesbar = (rolle, sub, k) => als(rolle, sub, async () => (await q("select key from public.app_state where key = $1", [k])).length);
const objLesbar = (rolle, sub, k) => als(rolle, sub, async () =>
  (await q("select name from storage.objects where bucket_id = 'kv-dateien' and name = $1", [k])).length);

const vorher = {};
const KEYS = ["file:f1", "foto:m1", "foto:d:anna@probe.test", "demo:file:d1", "file:geheim"];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  expect(migrationsListe()).toContain(NEU);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  vorher.funktionen = (await q(`select count(*)::int n from pg_proc
    where proname in ('kv_dateien_lesbar', 'kv_dateien_schreibbar')`))[0].n;
  vorher.storage = (await q("select to_regclass('storage.objects') r"))[0].r;

  // La doublure de Storage : ce que Supabase pose, réduit à ce que les policies lisent.
  await db.exec(`
    create schema if not exists storage;
    create table storage.buckets (id text primary key, name text not null, public boolean default false,
      file_size_limit bigint, allowed_mime_types text[]);
    create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets(id),
      name text not null, owner uuid, metadata jsonb, unique (bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema storage to authenticated, anon;
    grant select, insert, update, delete on storage.objects to authenticated;
    insert into storage.buckets (id, name, public) values ('sicherung-privat', 'sicherung-privat', false);
  `);
  await spielen(db, NEU);

  await db.exec(`
    insert into auth.users (id, email) values ('${MA}', 'ma-d@test'), ('${LOHN}', 'lohn-d@test');
    insert into public.profiles (id, email, role, drole) values
      ('${MA}', 'ma-d@test', 'mitarbeiter', null), ('${LOHN}', 'lohn-d@test', 'dispo', 'lohn');
  `);
  for (const k of KEYS) {
    await q("insert into public.app_state (key, value) values ($1, '\"x\"') on conflict (key) do nothing", [k]);
    await q("insert into storage.objects (bucket_id, name) values ('kv-dateien', $1)", [k]);
  }
  // S1 (03.11.2026, 20261103180290 EIN) : la session MA ne lit (et donc n'écrit) que SES fichiers.
  // Les pièces du banc sont les siennes (le dépôt réel les inscrit à app_state_ma_dateiautor).
  for (const k of KEYS.filter((x) => /^(demo:)?file:/.test(x)))
    await q("insert into public.app_state_ma_dateiautor (key, profil) values ($1, $2) on conflict do nothing", [k, MA]);
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ('file:geheim', $1) on conflict do nothing", [MA]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Stufe D · le bucket kv-dateien", () => {
  it("① sans schéma storage : les deux fonctions, rien d'autre, aucune erreur", () => {
    expect(vorher.storage).toBe(null);
    expect(vorher.funktionen).toBe(2);
  });

  it("② bucket privé, JSON seulement, 8 Mo ; la migration rejouée ne double rien", async () => {
    await spielen(db, NEU);
    expect(await q("select id, public, file_size_limit::int, allowed_mime_types from storage.buckets where id = 'kv-dateien'"))
      .toEqual([{ id: "kv-dateien", public: false, file_size_limit: 8388608, allowed_mime_types: ["application/json"] }]);
    const pol = await q("select policyname, cmd from pg_policies where schemaname = 'storage' and tablename = 'objects' order by 1");
    expect(pol).toEqual([
      { policyname: "kv_dateien_aendern", cmd: "UPDATE" },
      { policyname: "kv_dateien_einfuegen", cmd: "INSERT" },
      { policyname: "kv_dateien_lesen", cmd: "SELECT" },
    ]);
  });

  it("③ lire un objet = lire la clé du même nom, rôle par rôle", async () => {
    for (const [rolle, sub] of [["mitarbeiter", MA], ["lohn", LOHN]]) {
      for (const k of KEYS) expect(await objLesbar(rolle, sub, k), `${rolle} ${k}`).toBe(await kvLesbar(rolle, sub, k));
    }
    expect(await objLesbar("mitarbeiter", MA, "file:f1")).toBe(1);
  });

  it("③ la matrice de lecture arme file:geheim : le bucket suit, des deux côtés", async () => {
    await db.exec(`insert into public.app_state_lesematrix (grundschluessel, permission, scharf)
                   values ('file:geheim', 'lohn.select', true)`);
    expect(await kvLesbar("mitarbeiter", MA, "file:geheim")).toBe(0);
    expect(await objLesbar("mitarbeiter", MA, "file:geheim")).toBe(0);
    expect(await kvLesbar("lohn", LOHN, "file:geheim")).toBe(1);
    expect(await objLesbar("lohn", LOHN, "file:geheim")).toBe(1);
    await db.exec("delete from public.app_state_lesematrix where grundschluessel = 'file:geheim'");
    expect(await objLesbar("mitarbeiter", MA, "file:geheim")).toBe(1);
  });

  it("④ écrire : file:/foto: oui ; une autre clé ou un autre bucket : non", async () => {
    const rein = (bucket, name) => als("mitarbeiter", MA, () =>
      q("insert into storage.objects (bucket_id, name) values ($1, $2)", [bucket, name]));
    expect(await fehler(rein("kv-dateien", "file:neu"))).toBe(null);
    expect(await fehler(rein("kv-dateien", "demo:foto:neu"))).toBe(null);
    expect(await fehler(rein("kv-dateien", "state:fileindex"))).toMatch(/row-level security/);
    expect(await fehler(rein("kv-dateien", "fotos:1"))).toMatch(/row-level security/);
    expect(await fehler(rein("sicherung-privat", "file:neu"))).toMatch(/row-level security/);
    // l'écriture suit app_state_schreibbar : un upsert sur l'objet existe
    const n = await als("mitarbeiter", MA, async () =>
      (await q("update storage.objects set metadata = '{\"a\":1}' where bucket_id = 'kv-dateien' and name = 'file:f1' returning name")).length);
    expect(n).toBe(1);
  });

  it("④ aucune policy DELETE : l'effacement dépose wert: null, rien ne disparaît", async () => {
    const weg = await als("mitarbeiter", MA, async () =>
      (await q("delete from storage.objects where bucket_id = 'kv-dateien' and name = 'file:f1' returning name")).length);
    expect(weg).toBe(0);
    expect((await q("select count(*)::int n from storage.objects where name = 'file:f1'"))[0].n).toBe(1);
  });

  it("④ anon : ni lire ni écrire", async () => {
    await db.exec("set role anon");
    try {
      expect(await fehler(q("select name from storage.objects"))).toMatch(/permission denied/);
      expect(await fehler(q("select public.kv_dateien_lesbar('file:f1')"))).toMatch(/permission denied/);
    } finally { await db.exec("reset role"); }
  });
});
