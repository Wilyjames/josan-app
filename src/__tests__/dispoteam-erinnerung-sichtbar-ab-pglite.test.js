// ============================================================
//  06.11.2026 · DISPO-TEAM — DIE ERINNERUNG AUF DIE MINUTE, UNTER EINEM ECHTEN
//  POSTGRES (PGlite) : alle Migrationen des Depots, dann
//  20261106140000_dispoteam_erinnerung_sichtbar_ab.sql.
//   ① geplant : unsichtbar (sichtbar_ab), von der Uhr NICHT genommen, nicht
//      verfallen — auch wenn sie am Vortag angelegt wurde ;
//   ② nach der Zeit : beim ersten Tick genommen, und nur einmal ;
//   ③ abgesagt (zurueckgezogen_am, der bestehende Rückzug) : nie genommen ;
//   ④ notification_upsert_geplant (Weg notify) : geplant ; notification_upsert unverändert ;
//   ⑤ die Migration zweimal : derselbe Zustand.
//  Und 20261106140100 (Relecture M3) : dispo_team_konten liest (id, email,
//  drole, aktiv) der Dispo-Konten — nur für ein AKTIVES Dispo-Konto.
//  Rot ohne die Migration (keine Spalte sichtbar_ab).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const DIESE = "20261106140000_dispoteam_erinnerung_sichtbar_ab.sql";

const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
  create schema if not exists net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const un = async (sql, p) => (await q(sql, p))[0];

const TOM = "00000000-0000-4000-8000-0000000000e1";   // Teamleiter (fiktiv)
const EVA = "00000000-0000-4000-8000-0000000000e2";   // Einsatzleitung (fiktiv), mit Gerät
const als = async (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const alsServer = async () => db.query("select set_config('request.jwt.claims', '', false)");
const senden = async (liste) => (await un("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)])).r;
const nehmen = async () => (await q("select quelle_id from public.push_faellige_beanspruchen(200)")).map((r) => r.quelle_id);
const zeile = (qid) => un("select sichtbar_ab, push_ergebnis, push_gesendet_am, push_beansprucht_bis from public.notifications where quelle_id = $1", [qid]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien).toContain(DIESE);
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  await db.exec(`
    insert into auth.users (id, email) values ('${TOM}', 'tom.leiter@example.test'), ('${EVA}', 'eva.einsatz@example.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv) values
      ('${TOM}', 'tom.leiter@example.test', 'disposition', 'teamleiter', '{}', true),
      ('${EVA}', 'eva.einsatz@example.test', 'disposition', 'einsatzleiter', '{}', true);
    insert into public.push_subscriptions (profile_id, endpoint, keys) values
      ('${EVA}', 'https://fcm.example/eva', '{"p256dh":"x","auth":"y"}');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const glocke = (id, sichtbarAb) => ({ id, an: "konto:" + EVA, typ: "dispo_nachricht", prioritaet: "wichtig",
  titel: "Erinnerung von Tom", text: "Im Dispo-Team öffnen, um sie zu lesen.", ...(sichtbarAb ? { sichtbarAb } : {}) });

describe("Dispo-Team · Erinnerung : sichtbar_ab", () => {
  it("① geplant : die Spalte steht, die Uhr nimmt sie nicht, sie verfällt nicht (auch am Vortag angelegt)", async () => {
    await als(TOM);
    await senden([glocke("dm:r1:konto:eva", new Date(Date.now() + 3600e3).toISOString())]);
    await alsServer();
    expect((await zeile("dm:r1:konto:eva")).sichtbar_ab).not.toBeNull();
    expect(await nehmen()).not.toContain("dm:r1:konto:eva");
    await db.exec("alter table public.notifications disable trigger trg_00_schutz");
    await db.exec("update public.notifications set created_at = now() - interval '2 days' where quelle_id = 'dm:r1:konto:eva'");
    expect(await nehmen()).not.toContain("dm:r1:konto:eva");
    expect((await zeile("dm:r1:konto:eva")).push_ergebnis).toBeNull();   // nicht « verfallen »
  });

  it("② nach der Zeit : beim ersten Tick genommen — einmal", async () => {
    await db.exec("update public.notifications set daten = jsonb_set(daten, '{sichtbarAb}', to_jsonb((now() - interval '30 seconds')::text)) where quelle_id = 'dm:r1:konto:eva'");
    expect(new Date((await zeile("dm:r1:konto:eva")).sichtbar_ab).getTime()).toBeLessThan(Date.now());
    expect(await nehmen()).toContain("dm:r1:konto:eva");
    expect(await nehmen()).not.toContain("dm:r1:konto:eva");   // kein zweiter Push
  });

  it("③ abgesagt : der bestehende Rückzug — nie genommen", async () => {
    await als(TOM);
    await senden([glocke("dm:r2:konto:eva", new Date(Date.now() + 120e3).toISOString())]);
    await alsServer();
    await db.exec("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'dm:r2:konto:eva'");
    await db.exec("update public.notifications set daten = daten - 'sichtbarAb', sichtbar_ab = null where quelle_id = 'dm:r2:konto:eva'");
    expect(await nehmen()).not.toContain("dm:r2:konto:eva");
  });

  it("ohne sichtbarAb : sofort, wie gestern", async () => {
    await als(TOM);
    await senden([glocke("dm:n1:konto:eva")]);
    await alsServer();
    expect((await zeile("dm:n1:konto:eva")).sichtbar_ab).toBeNull();
    expect(await nehmen()).toContain("dm:n1:konto:eva");
  });

  it("④ Weg notify : notification_upsert_geplant plant ; notification_upsert bleibt die von gestern (eine Signatur)", async () => {
    await un(`select public.notification_upsert_geplant(p_empfaenger := '${EVA}', p_typ := 'dispo_nachricht', p_prioritaet := 'wichtig',
      p_titel := 'Erinnerung von Tom', p_quelle_id := 'dm:r3:konto:eva', p_absender := '${TOM}', p_sichtbar_ab := now() + interval '1 hour') as id`);
    await un(`select public.notification_upsert(p_empfaenger := '${EVA}', p_typ := 'dispo_nachricht', p_prioritaet := 'wichtig',
      p_titel := 'Neue Nachricht von Tom', p_quelle_id := 'dm:n2:konto:eva', p_absender := '${TOM}') as id`);
    const genommen = await nehmen();
    expect(genommen).not.toContain("dm:r3:konto:eva");
    expect(genommen).toContain("dm:n2:konto:eva");
    expect(Number((await un("select count(*) as c from pg_proc where proname = 'notification_upsert'")).c)).toBe(1);
    // die Zeit ist vorbei (gleiche Pforte, neue Zeit) : jetzt genommen, einmal
    await un(`select public.notification_upsert_geplant(p_empfaenger := '${EVA}', p_typ := 'dispo_nachricht', p_prioritaet := 'wichtig',
      p_titel := 'Erinnerung von Tom', p_quelle_id := 'dm:r3:konto:eva', p_absender := '${TOM}', p_sichtbar_ab := now() - interval '10 seconds') as id`);
    expect(await nehmen()).toContain("dm:r3:konto:eva");
    expect(await nehmen()).not.toContain("dm:r3:konto:eva");
  });

  it("die Uhr (push_uhr_ticken) zählt eine geplante Glocke nicht als fällig", async () => {
    const src = fs.readFileSync(path.join(MIG, DIESE), "utf8");
    expect(src).toMatch(/into v_faellig/);
    expect(src.split("into v_faellig")[0].split("select exists").pop()).toMatch(/sichtbar_ab is null or n\.sichtbar_ab <= now\(\)/);
  });

  // 06.11 (relecture P2C, MJ3) : nur die Disposition plant. Ein MA, der an « dispo » für +24 h legt : sofort, keine geplante Zeile.
  it("MJ3 · ein MA plant nichts : seine Glocke an die Disposition mit +24 h ist SOFORT (keine Zeile mit sichtbar_ab)", async () => {
    const MA = "00000000-0000-4000-8000-0000000000e5";
    await alsServer();
    await db.exec(`insert into auth.users (id, email) values ('${MA}', 'mia.ma@example.test') on conflict do nothing;
      insert into public.profiles (id, email, role, aktiv) values ('${MA}', 'mia.ma@example.test', 'mitarbeiter', true) on conflict (id) do nothing;`);
    const vorher = Number((await un("select count(*) as c from public.notifications where sichtbar_ab is not null")).c);
    await als(MA);
    await senden([{ id: "ma:plan:1", an: "dispo", typ: "info", prioritaet: "info", titel: "Hallo", sichtbarAb: new Date(Date.now() + 864e5).toISOString() }]);
    await alsServer();
    expect(Number((await un("select count(*) as c from public.notifications where sichtbar_ab is not null")).c)).toBe(vorher);
    const z = await q("select sichtbar_ab from public.notifications where quelle_id = 'ma:plan:1'");
    expect(z.every((x) => x.sichtbar_ab === null)).toBe(true);
  });

  // mn3 : eine geplante Glocke an jemanden OHNE Gerät wird erst zur Zeit « ohne_abo » geschlossen.
  it("mn3 · geplant, Empfänger ohne Gerät : die Uhr schließt sie nicht vor der Zeit", async () => {
    await als(EVA);
    await senden([{ id: "dm:r9:konto:tom", an: "konto:" + TOM, typ: "dispo_nachricht", prioritaet: "wichtig", titel: "Erinnerung von Eva",
      sichtbarAb: new Date(Date.now() + 864e5).toISOString() }, { id: "dm:n9:konto:tom", an: "konto:" + TOM, typ: "dispo_nachricht", prioritaet: "wichtig", titel: "Neue Nachricht von Eva" }]);
    await alsServer();
    await db.exec("update public.push_uhr set aktiv = true where id = 1");
    await un("select public.push_uhr_ticken() as r");
    expect((await zeile("dm:r9:konto:tom")).push_ergebnis).toBeNull();
    expect((await zeile("dm:n9:konto:tom")).push_ergebnis).toBe("ohne_abo");
  });

  it("⑤ die Migration zweimal : derselbe Zustand", async () => {
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, DIESE), "utf8"))));
    expect(Number((await un("select count(*) as c from pg_proc where proname in ('notification_upsert', 'notification_upsert_geplant')")).c)).toBe(2);
    expect(Number((await un("select count(*) as c from pg_trigger where tgname = 'trg_10_sichtbar_ab'")).c)).toBe(1);
  });
});

describe("Dispo-Team · dispo_team_konten (20261106140100)", () => {
  const MA = "00000000-0000-4000-8000-0000000000e3";
  it("ein aktives Dispo-Konto liest die Dispo-Konten mit aktiv ; ein Mitarbeiter und ein deaktiviertes Konto lesen nichts", async () => {
    await alsServer();
    await db.exec(`insert into auth.users (id, email) values ('${MA}', 'max.ma@example.test');
      insert into public.profiles (id, email, role, aktiv) values ('${MA}', 'max.ma@example.test', 'mitarbeiter', true);`);
    await db.exec("set role authenticated");
    try {
      await als(TOM);
      const r = await q("select email, aktiv from public.dispo_team_konten() order by email");
      expect(r).toEqual([{ email: "eva.einsatz@example.test", aktiv: true }, { email: "tom.leiter@example.test", aktiv: true }]);
      await als(MA);
      expect(await q("select * from public.dispo_team_konten()")).toEqual([]);
    } finally { await db.exec("reset role"); }
    await alsServer();
    await db.exec(`update public.profiles set aktiv = false where id = '${EVA}'`);
    await db.exec("set role authenticated");
    try {
      await als(TOM);
      expect((await q("select email, aktiv from public.dispo_team_konten() where email like 'eva%'"))[0].aktiv).toBe(false);
      await als(EVA);
      expect(await q("select * from public.dispo_team_konten()")).toEqual([]);
    } finally { await db.exec("reset role"); }
    expect((await un("select has_function_privilege('anon', 'public.dispo_team_konten()', 'EXECUTE') as x")).x).toBe(false);
  });

  // 06.11 (Regel Proprietaire, vorrangig) : kein Testkonto der Produktion (@josan-test.invalid).
  it("ein Testkonto wird nicht gelesen — und ein angemeldetes Testkonto liest niemanden", async () => {
    const TK = "00000000-0000-4000-8000-0000000000e4";
    await alsServer();
    await db.exec(`update public.profiles set aktiv = true where id = '${EVA}';
      insert into auth.users (id, email) values ('${TK}', 'p-rolle-lohn@josan-test.invalid');
      insert into public.profiles (id, email, role, drole, droles, aktiv) values ('${TK}', 'p-rolle-lohn@josan-test.invalid', 'disposition', 'lohn', '{}', true);`);
    expect((await un("select public.ist_testkonto(' P-Rolle-X@JOSAN-TEST.invalid ') as a, public.ist_testkonto('ida@example.test') as b"))).toEqual({ a: true, b: false });
    await db.exec("set role authenticated");
    try {
      await als(TOM);
      const r = await q("select email from public.dispo_team_konten() order by email");
      expect(r.map((x) => x.email)).toEqual(["eva.einsatz@example.test", "tom.leiter@example.test"]);
      await als(TK);
      expect(await q("select * from public.dispo_team_konten()")).toEqual([]);
    } finally { await db.exec("reset role"); }
  });
});
