// ============================================================
//  LAUF 4 · rappels-push · P4 (06.11.2026, Proprietaire : « ok fait p3 et p4 »)
//  20261106150350_rappels_push_abdeckung.sql sous un vrai Postgres (PGlite),
//  toutes les migrations du dépôt posées avant.
//   ① push_abdeckung : chacun lit SES appareils (nombre, téléphone oui/non) ;
//      seuls administrator et geschaeftsfuehrung (config.write) lisent les chiffres de tous —
//      sans compte test, sans nom ; non connecté → 42501 ;
//   ② push_abo_erinnern, le LUNDI : une glocke « Benachrichtigungen fehlen »
//      aux comptes actifs SANS appareil connectés depuis 30 jours ; jamais à
//      un compte abonné, test, inactif ou dormant ; une seule par semaine ;
//   ③ jamais poussée : marquée 'nur_glocke' tout de suite, l'horloge ne la
//      prend pas et ne la compte pas « ohne_abo » ;
//   ④ chaque jour : retirée (pas supprimée) dès qu'un appareil arrive, et
//      celles des semaines passées ; les autres jours, rien de neuf ;
//   ⑤ l'interrupteur read_from["push:abo_erinnerung"]="aus" arrête tout ;
//   ⑥ authenticated n'exécute pas push_abo_erinnern ; le job pg_cron existe ;
//      la migration deux fois : même état.
//  ROUGE sans la migration (fonctions absentes).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { vi as viHorloge, beforeAll as avantTout, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées de 2026 ;
//  sans horloge tenue il rougit dès le 01.01.2027 (rejeu daté). Même assertions, à date fixe.
avantTout(() => { viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] }); });
apresTout(() => { viHorloge.useRealTimers(); });

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const DIESE = "20261106150350_rappels_push_abdeckung.sql";
const AKTIV = "20261106150351_rappels_push_aktivitaet.sql";   // Relecture m3
const ROLLBACK = path.resolve(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4/RAPPELS-PUSH/rollback-150350.sql");   // Relecture m4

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
  create function cron.unschedule(job_name text) returns boolean language sql as $$
    delete from cron.job where jobname = job_name returning true $$;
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
const id = (n) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, "0")}`;
const ADMIN = id(1), ANNA = id(2), BEN = id(3), MARA = id(4), TEST = id(5), ALT = id(6), WEG = id(7), CARL = id(8), SINA = id(9), EXT = id(10);
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const alsServer = () => db.query("select set_config('request.jwt.claims', '', false)");
//  Lundi 09.11.2026 (KW46) et mardi 10.11.2026, 08:37 Berlin.
const MONTAG = "2026-11-09T07:37:00Z", DIENSTAG = "2026-11-10T07:37:00Z", MONTAG2 = "2026-11-16T07:37:00Z";
const lauf = async (t) => (await un("select public.push_abo_erinnern($1::timestamptz) as r", [t])).r;
const glocken = (wer) => q("select quelle_id, push_ergebnis, push_gesendet_am, zurueckgezogen_am, ziel from public.notifications where empfaenger_id = $1 and typ = 'push_fehlt' order by quelle_id", [wer]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  expect(dateien).toContain(DIESE);
  expect(dateien).toContain(AKTIV);
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  //  Le monde de dev n'a pas auth.users.last_sign_in_at ; Supabase l'a.
  await db.exec("alter table auth.users add column if not exists last_sign_in_at timestamptz");
  //  m3 : GoTrue renouvelle la session (auth.sessions.refreshed_at/updated_at) sans toucher last_sign_in_at.
  await db.exec("create table if not exists auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid, created_at timestamp, updated_at timestamp, refreshed_at timestamp)");
  const frisch = "'2026-11-05T08:00:00Z'", alt = "'2026-09-01T08:00:00Z'";
  await db.exec(`
    insert into auth.users (id, email, last_sign_in_at) values
      ('${ADMIN}', 'chef.verwaltung@example.test', ${frisch}),
      ('${ANNA}', 'anna.dispo@example.test', ${frisch}),
      ('${BEN}', 'ben.dispo@example.test', ${frisch}),
      ('${MARA}', 'mara.ma@example.test', ${frisch}),
      ('${TEST}', 'p-rolle@josan-test.invalid', ${frisch}),
      ('${ALT}', 'otto.dormant@example.test', ${alt}),
      ('${WEG}', 'weg.inaktiv@example.test', ${frisch}),
      ('${SINA}', 'sina.pwa@example.test', ${alt}),
      ('${EXT}', 'ext.partner@example.test', ${frisch});
    insert into auth.sessions (user_id, created_at, updated_at, refreshed_at) values
      ('${SINA}', '2026-08-30T08:00:00', '2026-11-05T08:00:00', '2026-11-05T08:00:00'),
      ('${ALT}', '2026-08-30T08:00:00', '2026-09-01T08:00:00', null);
    insert into public.profiles (id, email, role, drole, droles, aktiv) values
      ('${ADMIN}', 'chef.verwaltung@example.test', 'disposition', 'master', '{}', true),
      ('${ANNA}', 'anna.dispo@example.test', 'disposition', 'einsatzleiter', '{}', true),
      ('${BEN}', 'ben.dispo@example.test', 'disposition', 'einsatzleiter', '{}', true),
      ('${MARA}', 'mara.ma@example.test', 'mitarbeiter', null, '{}', true),
      ('${TEST}', 'p-rolle@josan-test.invalid', 'disposition', 'einsatzleiter', '{}', true),
      ('${ALT}', 'otto.dormant@example.test', 'disposition', 'einsatzleiter', '{}', true),
      ('${WEG}', 'weg.inaktiv@example.test', 'disposition', 'einsatzleiter', '{}', false),
      ('${SINA}', 'sina.pwa@example.test', 'disposition', 'einsatzleiter', '{}', true),
      ('${EXT}', 'ext.partner@example.test', 'extern', null, '{}', true);
    update public.profiles set rolle = 'administrator' where id = '${ADMIN}';
    insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent) values
      ('${ADMIN}', 'https://push.example/admin-pc', '{"p256dh":"x","auth":"y"}', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130'),
      ('${BEN}', 'https://push.example/ben-handy', '{"p256dh":"x","auth":"y"}', 'Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/130 Mobile');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("P4 ① push_abdeckung", () => {
  it("non connecté : 42501", async () => {
    await alsServer();
    await expect(q("select public.push_abdeckung()")).rejects.toThrow(/nicht angemeldet/);
  });
  it("un Dispo lit SES appareils, jamais ceux des autres", async () => {
    await als(BEN);
    const r = (await un("select public.push_abdeckung() as r")).r;
    expect(r.eigen).toEqual({ geraete: 1, handy: true });
    expect(r.alle).toBeNull();
    await als(ANNA);
    expect((await un("select public.push_abdeckung() as r")).r).toEqual({ eigen: { geraete: 0, handy: false }, alle: null });
    expect((await un("select public.authorize('verwaltung.write') as v")).v, "un Einsatzleiter a verwaltung.write : ce droit-là ne suffit pas").toBe(true);
  });
  it("l'administrateur (config.write) lit les chiffres de tous, sans compte test ni inactif", async () => {
    await als(ADMIN);
    const r = (await un("select public.push_abdeckung() as r")).r;
    expect(r.eigen).toEqual({ geraete: 1, handy: false });   // un PC n'est pas un téléphone
    expect(r.alle).toMatchObject({ konten: 7, mit_abo: 2, handy: 1, aktiv_30t: 6, aktiv_30t_mit_abo: 2 });   // Sina : session renouvelée (m3)
    expect(r.alle.je_rolle).toEqual([{ rolle: "disposition", konten: 5, mit_abo: 2 }, { rolle: "extern", konten: 1, mit_abo: 0 }, { rolle: "mitarbeiter", konten: 1, mit_abo: 0 }]);
    expect(JSON.stringify(r)).not.toMatch(/@|example|anna|ben/i);
  });
});

describe("P4 ②③ le lundi : une glocke, jamais poussée", () => {
  it("seulement aux comptes actifs, sans appareil, connectés depuis 30 jours, hors test", async () => {
    await alsServer();
    const r = await lauf(MONTAG);
    expect(r).toMatchObject({ lauf: "ok", woche: "2026-W46", gesetzt: 3 });
    expect((await glocken(ANNA)).map((g) => g.quelle_id)).toEqual(["push-fehlt:2026-W46"]);
    expect((await glocken(MARA)).map((g) => g.quelle_id)).toEqual(["push-fehlt:2026-W46"]);
    expect((await glocken(SINA)).map((g) => g.quelle_id), "m3 : session renouvelée = active").toEqual(["push-fehlt:2026-W46"]);
    for (const wer of [ADMIN, BEN, TEST, ALT, WEG]) expect(await glocken(wer), wer).toEqual([]);
    expect(await glocken(EXT), "m1 : ni Dispo ni MA → rien").toEqual([]);
  });
  it("la cible : le Konto pour la Dispo, l'onglet profil pour la MA", async () => {
    expect((await glocken(ANNA))[0].ziel).toEqual({ view: "konto", anker: "konto.benachrichtigungen" });
    expect((await glocken(MARA))[0].ziel).toEqual({ tab: "profil", anker: "ma-profil.benachrichtigungen" });
  });
  it("jamais poussée : 'nur_glocke', l'horloge ne la prend pas", async () => {
    const g = (await glocken(ANNA))[0];
    expect(g.push_ergebnis).toBe("nur_glocke");
    expect(g.push_gesendet_am).not.toBeNull();
    await db.exec(`insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent) values
      ('${MARA}', 'https://push.example/mara', '{"p256dh":"x","auth":"y"}', 'iPhone Mobile')`);
    const genommen = (await q("select quelle_id from public.push_faellige_beanspruchen(200)")).map((x) => x.quelle_id);
    expect(genommen).not.toContain("push-fehlt:2026-W46");
  });
  it("une seule par semaine : relancé le même lundi, rien de neuf", async () => {
    await db.exec(`delete from public.push_subscriptions where endpoint = 'https://push.example/mara'`);
    expect((await lauf(MONTAG)).gesetzt).toBe(0);
    expect(await glocken(ANNA)).toHaveLength(1);
  });
});

describe("P4 ④ chaque jour : retirée dès qu'un appareil arrive", () => {
  it("mardi : Carl, nouveau compte sans appareil, n'a rien avant lundi (une par semaine, le lundi)", async () => {
    await db.exec(`insert into auth.users (id, email, last_sign_in_at) values ('${CARL}', 'carl.neu@example.test', '2026-11-10T06:00:00Z');
      insert into public.profiles (id, email, role, drole, droles, aktiv) values ('${CARL}', 'carl.neu@example.test', 'disposition', 'einsatzleiter', '{}', true)`);
  });
  it("mardi : rien de neuf ; Anna s'abonne → sa glocke est retirée, pas supprimée ; Mara garde la sienne", async () => {
    await db.exec(`insert into public.push_subscriptions (profile_id, endpoint, keys, user_agent) values
      ('${ANNA}', 'https://push.example/anna', '{"p256dh":"x","auth":"y"}', 'Android Mobile')`);
    const r = await lauf(DIENSTAG);
    expect(r).toMatchObject({ gesetzt: 0, zurueckgezogen: 1 });
    expect((await glocken(ANNA))[0].zurueckgezogen_am).not.toBeNull();
    expect((await glocken(MARA))[0].zurueckgezogen_am).toBeNull();
    expect(await glocken(CARL)).toEqual([]);
  });
  it("lundi suivant : celle de la semaine passée est retirée, une nouvelle pour Mara et Carl", async () => {
    const r = await lauf(MONTAG2);
    expect(r).toMatchObject({ woche: "2026-W47", gesetzt: 3, zurueckgezogen: 2 });
    expect((await glocken(CARL)).map((g) => g.quelle_id)).toEqual(["push-fehlt:2026-W47"]);
    const m = await glocken(MARA);
    expect(m.map((g) => [g.quelle_id, !!g.zurueckgezogen_am])).toEqual([["push-fehlt:2026-W46", true], ["push-fehlt:2026-W47", false]]);
  });
});

describe("P4 ⑤⑥ interrupteur, droits, cron, rejouable", () => {
  it("read_from[push:abo_erinnerung] = aus : rien", async () => {
    await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"push:abo_erinnerung":"aus"}'::jsonb)
      on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"push:abo_erinnerung":"aus"}'::jsonb`);
    expect(await lauf("2026-11-23T07:37:00Z")).toEqual({ lauf: "aus" });
    expect(await glocken(MARA)).toHaveLength(2);
    await db.exec(`update public.app_config set value = value - 'push:abo_erinnerung' where key = 'read_from'`);
  });
  it("authenticated n'exécute pas push_abo_erinnern", async () => {
    const r = await un(`select has_function_privilege('authenticated', 'public.push_abo_erinnern(timestamptz)', 'execute') as a,
      has_function_privilege('authenticated', 'public.push_abdeckung()', 'execute') as b`);
    expect(r).toEqual({ a: false, b: true });
  });
  it("le job pg_cron existe, chaque jour à 07:37 UTC", async () => {
    expect(await un("select schedule, command from cron.job where jobname = 'push-abo-erinnerung'"))
      .toEqual({ schedule: "37 7 * * *", command: "select public.push_abo_erinnern()" });
  });
  it("m3 : la dernière activité = la plus récente de la connexion et du renouvellement de session", async () => {
    await alsServer();
    const r = await un(`select public.push_letzte_aktivitaet('${SINA}') as s, public.push_letzte_aktivitaet('${ALT}') as a, public.push_letzte_aktivitaet('${ANNA}') as n`);
    expect(new Date(r.s).toISOString()).toBe("2026-11-05T08:00:00.000Z");
    expect(new Date(r.a).toISOString()).toBe("2026-09-01T08:00:00.000Z");
    expect(new Date(r.n).toISOString()).toBe("2026-11-05T08:00:00.000Z");   // sans session : last_sign_in_at
    expect((await un("select has_function_privilege('authenticated', 'public.push_letzte_aktivitaet(uuid)', 'execute') as x")).x).toBe(false);
  });
  it("m3 (Relecture n1) : plusieurs sessions → la plus récente ; refreshed_at seul ou updated_at seul suffit", async () => {
    await alsServer();
    //  Comptes sans profil ni auth.users : seules leurs sessions parlent (last_sign_in_at = null).
    const ZWEI = id(20), NUR_REFRESH = id(21), NUR_UPDATE = id(22);
    await db.exec(`insert into auth.sessions (user_id, created_at, updated_at, refreshed_at) values
      ('${ZWEI}', '2026-08-01T08:00:00', '2026-09-01T08:00:00', '2026-09-01T08:00:00'),
      ('${ZWEI}', '2026-08-01T08:00:00', '2026-11-04T08:00:00', '2026-11-04T08:00:00'),
      ('${NUR_REFRESH}', '2026-08-01T08:00:00', '2026-09-01T08:00:00', '2026-11-03T08:00:00'),
      ('${NUR_UPDATE}', '2026-08-01T08:00:00', '2026-11-02T08:00:00', null)`);
    const r = await un(`select public.push_letzte_aktivitaet('${ZWEI}') as z, public.push_letzte_aktivitaet('${NUR_REFRESH}') as r,
      public.push_letzte_aktivitaet('${NUR_UPDATE}') as u`);
    expect(new Date(r.z).toISOString(), "la plus récente des deux sessions (max, pas min)").toBe("2026-11-04T08:00:00.000Z");
    expect(new Date(r.r).toISOString(), "refreshed_at frais, updated_at ancien").toBe("2026-11-03T08:00:00.000Z");
    expect(new Date(r.u).toISOString(), "updated_at frais, refreshed_at null").toBe("2026-11-02T08:00:00.000Z");
    await db.exec(`delete from auth.sessions where user_id in ('${ZWEI}', '${NUR_REFRESH}', '${NUR_UPDATE}')`);
  });
  it("m3 (Relecture n3) : push_letzte_aktivitaet est security definer, search_path figé", async () => {
    const f = await un(`select prosecdef as d, proconfig as c from pg_proc where oid = 'public.push_letzte_aktivitaet(uuid)'::regprocedure`);
    expect(f.d).toBe(true);
    expect(f.c).toEqual(["search_path=public, pg_temp"]);
    const text = fs.readFileSync(path.join(MIG, AKTIV), "utf8");
    expect(text).toMatch(/function public\.push_letzte_aktivitaet\(p_uid uuid\)\nreturns timestamptz\nlanguage plpgsql\nstable\nsecurity definer\nset search_path = public, pg_temp\nas \$\$/);
  });
  it("la migration deux fois (150350 puis 150351) : même état", async () => {
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, DIESE), "utf8"))));
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, AKTIV), "utf8"))));
    expect((await un("select count(*)::int as n from cron.job where jobname = 'push-abo-erinnerung'")).n).toBe(1);
    expect(await glocken(MARA)).toHaveLength(2);
  });
});

describe("P4 ⑦ retour en arrière complet (Relecture m4)", () => {
  it("retire les cloches posées (sans les supprimer), puis le Takt et les fonctions ; rejouable", async () => {
    const vorher = (await un("select count(*)::int as n from public.notifications where typ = 'push_fehlt'")).n;
    expect(vorher).toBeGreaterThan(0);
    await alsServer();
    //  Relecture n2 : une cloche déjà retirée garde SA date (le rollback ne réécrit que les ouvertes).
    const schonWeg = await q(`select id, zurueckgezogen_am::text as z from public.notifications
      where typ = 'push_fehlt' and zurueckgezogen_am is not null order by id`);
    expect(schonWeg.length).toBeGreaterThan(0);
    await db.exec(__anwenden(() => fs.readFileSync(ROLLBACK, "utf8")));
    expect(await q(`select id, zurueckgezogen_am::text as z from public.notifications
      where id = any($1::uuid[]) order by id`, [schonWeg.map((g) => g.id)])).toEqual(schonWeg);
    const r = await un(`select count(*)::int as n, count(*) filter (where zurueckgezogen_am is null)::int as offen
      from public.notifications where typ = 'push_fehlt'`);
    expect(r).toEqual({ n: vorher, offen: 0 });
    expect((await un("select count(*)::int as n from cron.job where jobname = 'push-abo-erinnerung'")).n).toBe(0);
    expect(await un(`select to_regprocedure('public.push_abo_erinnern(timestamptz)') is null as a, to_regprocedure('public.push_abdeckung()') is null as b,
      to_regprocedure('public.push_letzte_aktivitaet(uuid)') is null as c, to_regprocedure('public.push_abo_ist_handy(text)') is null as d`))
      .toEqual({ a: true, b: true, c: true, d: true });
    await db.exec(__anwenden(() => fs.readFileSync(ROLLBACK, "utf8")));
    expect((await un("select count(*)::int as n from public.notifications where typ = 'push_fehlt'")).n).toBe(vorher);
  });
});
