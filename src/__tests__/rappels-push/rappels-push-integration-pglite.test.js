// ============================================================
//  LAUF 4 · rappels-push · 06.11.2026 — LE RAPPEL À L'HEURE ET LE PUSH, APRÈS
//  LA POSE DE TOUS LES LOTS, SOUS UN VRAI POSTGRES (PGlite).
//
//  Ordre de Proprietaire (14:52, « corrige ») : un rappel doit sonner à l'heure
//  exacte, envoyé PAR LE SERVEUR, et arriver sur le téléphone. La chaîne
//  existe (pg_cron « push-uhr » chaque minute → push_uhr_ticken → push-dispatch) ;
//  l'heure exacte vient de dispoteam-modern (20261106140000, sichtbar_ab) ;
//  la relance Bestätigung de ma-erreichbarkeit (120600, 150200) ; et
//  anrufen-glocke (140200) RÉÉCRIT glocke_senden APRÈS 140000.
//
//  Ce banc ne refait pas celui de dispoteam (sichtbar_ab seul). Il prouve que,
//  TOUTES les migrations du dépôt posées dans l'ordre du train :
//   ① les quatre migrations sont là (ROUGE sur 0da52d588 : elles n'y sont pas) ;
//   ② la DERNIÈRE définition de push_faellige_beanspruchen et de
//      push_uhr_ticken garde la règle « pas avant sichtbar_ab » (aucun lot
//      posé après ne l'écrase) ;
//   ③ une Erinnerung planifiée par un compte Dispo, par le glocke_senden FINAL
//      (celui d'anrufen-glocke), n'est ni prise ni « fällig » pour l'horloge
//      avant l'heure, puis prise UNE fois à l'heure, et l'horloge appelle
//      push-dispatch ;
//   ④ une Direktnachricht sans heure part au premier tic ;
//   ⑤ une glocke serveur (e6_glocke_setzen, le chemin de la relance
//      Bestätigung) part au premier tic, même avec un sichtbarAb glissé dans
//      ses données (seul un compte Dispo planifie) ;
//   ⑥ la relance Bestätigung finale (150200) ne planifie rien.
//  VERT sur la fusion locale ma-erreichbarkeit + dispoteam-modern +
//  anrufen-glocke (jamais poussée).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const NOETIG = [
  "20261106120600_lauf4_bestaetigung_erinnerung.sql",
  "20261106140000_dispoteam_erinnerung_sichtbar_ab.sql",
  "20261106140200_anrufen_glocke_melder_vom_server.sql",
  "20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql",
];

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

const TOM = "00000000-0000-4000-8000-0000000000f1";   // Dispo (fictif), planifie
const EVA = "00000000-0000-4000-8000-0000000000f2";   // Dispo (fictive), avec appareil
const als = async (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const alsServer = async () => db.query("select set_config('request.jwt.claims', '', false)");
const senden = async (liste) => (await un("select public.glocke_senden($1::jsonb) as r", [JSON.stringify(liste)])).r;
const nehmen = async () => (await q("select quelle_id from public.push_faellige_beanspruchen(200)")).map((r) => r.quelle_id);
const zeile = (qid) => un("select sichtbar_ab, absender_id from public.notifications where quelle_id = $1", [qid]);
const def = async (fn) => (await un(`select string_agg(pg_get_functiondef(p.oid), E'\\n') as d from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1`, [fn])).d || "";
//  L'horloge : interrupteur, adresse, dernier succès frais (pas de sonde), pas d'appel en cours.
const tic = async () => {
  await db.exec(`update public.push_uhr set aktiv = true,
    dispatch_url = 'https://abcdefghijklmnopqrst.supabase.co/functions/v1/push-dispatch',
    letzter_erfolg = now(), letzter_aufruf = null, letzter_tick = null where id = 1`);
  return (await un("select public.push_uhr_ticken() as r")).r;
};
const dm = (id, sichtbarAb) => ({ id, an: "konto:" + EVA, typ: "dispo_nachricht", prioritaet: "wichtig",
  titel: "Erinnerung von Tom", text: "Im Dispo-Team öffnen, um sie zu lesen.", ...(sichtbarAb ? { sichtbarAb } : {}) });
const alleFrei = () => db.exec("update public.notifications set push_gesendet_am = now() where push_gesendet_am is null");

let dateien = [];
beforeAll(async () => {
  dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
    .filter((f) => !Object.values(VORHER).includes(f))
    .flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
  if (!NOETIG.every((f) => dateien.includes(f))) return;   // ① le dit, sans décor inutile
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of dateien) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec("set timezone to 'UTC'");
  await db.exec(`
    insert into auth.users (id, email) values ('${TOM}', 'tom.plan@example.test'), ('${EVA}', 'eva.dispo@example.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv) values
      ('${TOM}', 'tom.plan@example.test', 'disposition', 'teamleiter', '{}', true),
      ('${EVA}', 'eva.dispo@example.test', 'disposition', 'einsatzleiter', '{}', true);
    insert into public.push_subscriptions (profile_id, endpoint, keys) values
      ('${EVA}', 'https://fcm.example/eva', '{"p256dh":"x","auth":"y"}');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("rappels-push ① les lots sont posés", () => {
  it("les quatre migrations de la chaîne du rappel sont dans le dépôt", () => {
    for (const f of NOETIG) expect(dateien, f).toContain(f);
  });
});

describe("rappels-push ② aucune migration posée après n'écrase la règle de l'heure", () => {
  it("push_faellige_beanspruchen et push_uhr_ticken FINALES lisent sichtbar_ab", async () => {
    expect(db, "décor non monté (①)").toBeTruthy();
    expect(await def("push_faellige_beanspruchen")).toMatch(/sichtbar_ab/);
    expect(await def("push_uhr_ticken")).toMatch(/sichtbar_ab/);
  });
  it("la dernière migration qui réécrit chacune est 140000 ou plus récente", () => {
    for (const fn of ["push_faellige_beanspruchen", "push_uhr_ticken"]) {
      const re = new RegExp(`create or replace function public\\.${fn}\\b`, "i");
      const letzte = dateien.filter((f) => re.test(fs.readFileSync(path.join(MIG, f), "utf8"))).pop();
      expect(letzte >= "20261106140000", `${fn} : ${letzte}`).toBe(true);
    }
  });
});

describe("rappels-push ③ l'Erinnerung planifiée sonne à l'heure, par le serveur", () => {
  it("avant l'heure : sichtbar_ab posé par le glocke_senden FINAL, ni prise ni « fällig »", async () => {
    await alleFrei();
    await als(TOM);
    await senden([dm("dm:i1:konto:eva", new Date(Date.now() + 5 * 60e3).toISOString())]);
    await alsServer();
    const z = await zeile("dm:i1:konto:eva");
    expect(z.absender_id).toBe(TOM);
    expect(z.sichtbar_ab).not.toBeNull();
    expect(await tic()).toBe("nichts");
    expect(await nehmen()).not.toContain("dm:i1:konto:eva");
  });
  it("destinataire SANS appareil : l'horloge ne la clôt pas « ohne_abo » avant l'heure (il peut encore s'abonner)", async () => {
    await als(EVA);
    await senden([{ ...dm("dm:i9:konto:tom", new Date(Date.now() + 5 * 60e3).toISOString()), an: "konto:" + TOM }]);
    await alsServer();
    await tic();
    expect((await un("select push_ergebnis from public.notifications where quelle_id = 'dm:i9:konto:tom'")).push_ergebnis).toBeNull();
  });
  it("l'heure venue : l'horloge appelle push-dispatch, l'avis est pris UNE fois", async () => {
    await db.exec("update public.notifications set daten = jsonb_set(daten, '{sichtbarAb}', to_jsonb((now() - interval '5 seconds')::text)) where quelle_id = 'dm:i1:konto:eva'");
    const vorher = (await un("select count(*)::int as n from net.aufrufe")).n;
    expect(await tic()).toBe("aufgerufen");
    expect((await un("select count(*)::int as n from net.aufrufe")).n).toBe(vorher + 1);
    expect(await nehmen()).toContain("dm:i1:konto:eva");
    expect(await nehmen()).not.toContain("dm:i1:konto:eva");
  });
});

describe("rappels-push ④⑤ ce qui n'est pas planifié part au premier tic", () => {
  it("④ une Direktnachricht sans heure", async () => {
    await alleFrei();
    await als(TOM);
    await senden([dm("dm:i2:konto:eva")]);
    await alsServer();
    expect((await zeile("dm:i2:konto:eva")).sichtbar_ab).toBeNull();
    expect(await tic()).toBe("aufgerufen");
    expect(await nehmen()).toContain("dm:i2:konto:eva");
  });
  it("⑤ une glocke serveur (e6_glocke_setzen, chemin de la relance Bestätigung), même avec un sichtbarAb glissé", async () => {
    await alleFrei();
    await alsServer();
    await un(`select public.e6_glocke_setzen('konto:${EVA}', 'bestaetigung-erinnerung:i3', 'bestaetigung_erinnerung', 'wichtig',
      'Bitte Schichten bestätigen', null, null, jsonb_build_object('sichtbarAb', (now() + interval '1 day')::text)) as r`);
    expect((await zeile("bestaetigung-erinnerung:i3")).sichtbar_ab).toBeNull();
    expect(await tic()).toBe("aufgerufen");
    expect(await nehmen()).toContain("bestaetigung-erinnerung:i3");
  });
});

describe("rappels-push ⑥ la relance Bestätigung finale ne planifie rien", () => {
  it("bestaetigung_erinnern (150200) passe par e6_glocke_setzen et ne nomme pas sichtbarAb", async () => {
    const d = await def("bestaetigung_erinnern");
    expect(d).toMatch(/e6_glocke_setzen/);
    expect(d).not.toMatch(/sichtbarAb|sichtbar_ab/);
  });
});
