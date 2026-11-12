// ============================================================
//  LA CHAINE PUSH « HORLOGE », SOUS UN VRAI POSTGRES (PGlite, en memoire).
//
//  24.09.2026, decision de le propriétaire : « Construire la chaine ». Ce banc joue
//  les DEUX migrations du depot, telles qu elles sont ecrites
//  (supabase/migrations/20260925090000_push_kette_zustellung.sql puis
//  20260925090100_push_kette_die_uhr.sql), sur un decor minimal qui reproduit
//  l etat MESURE des deux mondes le 24.09 : notification_upsert et les trois
//  benachrichtige_* ouverts a authenticated, push_subscriptions en FOR ALL,
//  Vault vide, ni pg_cron ni pg_net.
//
//  Ce que le decor imite (et qu un banc ne prouve donc pas) : auth.uid() lit
//  le claim `sub`, Vault est une table en clair, net.http_post RETIENT la
//  requete au lieu de l envoyer, cron.schedule range une ligne. Les deux
//  lignes « create extension » de l horloge sont retirees : PGlite n a ni
//  pg_cron ni pg_net. Tout le reste est le SQL du depot, execute.
//
//  CE QUE CE BANC TIENT :
//   ① les portes d ecriture sont refermees (plus d EXECUTE pour authenticated),
//      et push_subscriptions ne se lit que par son proprietaire ;
//   ② l appareil s enregistre par la porte serveur, change de mains sans
//      emporter les avis de l autre, et ne s inscrit pas sans consentement ;
//   ③ un avis identique ne redevient pas « a pousser » ; un avis change, oui ;
//   ④ deux tours ne prennent jamais la meme ligne ; la reprise ne sert que les
//      appareils manques ; le quatrieme echec clot ; un avis change pendant le
//      tour n est pas marque a tort ;
//   ⑤ le secret nait dans la base, la signature se verifie, et le tic ne
//      l envoie jamais : seuls l horodatage et le HMAC partent ;
//   ⑥ la disponibilite ne dit « bereit » que quand tout est la ;
//   ⑦ la sonde ne vise que l appelant et SON appareil ;
//   ⑧ l arriere est solde une fois, et une seconde application ne solde rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

const MIG = path.resolve(process.cwd(), "supabase", "migrations");
const ZUSTELLUNG = fs.readFileSync(path.join(MIG, "20260925090000_push_kette_zustellung.sql"), "utf8");
const UHR = fs.readFileSync(path.join(MIG, "20260925090100_push_kette_die_uhr.sql"), "utf8");
const ohneKommentare = (s) => s.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";
const DISPO = "33333333-3333-4333-8333-333333333333";
const EP_A = "https://fcm.googleapis.com/fcm/send/eA1:APA91bHaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const EP_B = "https://updates.push.services.mozilla.com/wpush/v2/gAAAAABbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const P256 = "B" + "x".repeat(86);
const AUTH = "y".repeat(22);

const DECOR = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  create schema extensions;
  create extension pgcrypto schema extensions;
  create schema vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique,
    description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null,
    new_description text default '', new_key_id uuid default null) returns uuid language sql as $$
    insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;

  create type public.rolle as enum ('disposition', 'mitarbeiter');
  create type public.notification_prioritaet as enum ('info', 'wichtig', 'kritisch');
  create table public.profiles (id uuid primary key, role text, aktiv boolean default true, email text, mitarbeiter_id text);
  create table public.tabellen_klassen (tabelle text primary key, klasse text not null, begruendung text not null,
    quelle_key text, ordnung int not null default 0, geaendert_am timestamptz not null default now());
  create table public.notifications (
    id uuid primary key default gen_random_uuid(),
    empfaenger_id uuid references public.profiles (id) on delete cascade,
    typ text not null, prioritaet public.notification_prioritaet not null default 'info',
    titel text not null, text text, ref_tabelle text, ref_id uuid,
    gelesen_am timestamptz, bestaetigt_am timestamptz, push_gesendet_am timestamptz,
    created_at timestamptz not null default now(), ziel jsonb, quelle_id text, source_id text,
    an text, deadline timestamptz, zurueckgezogen_am timestamptz);
  create unique index notifications_quelle_uq on public.notifications (empfaenger_id, quelle_id) where quelle_id is not null;
  create table public.push_subscriptions (id uuid primary key default gen_random_uuid(),
    profile_id uuid not null references public.profiles (id) on delete cascade,
    endpoint text not null unique, keys jsonb not null, user_agent text,
    created_at timestamptz not null default now());
  alter table public.notifications enable row level security;
  alter table public.push_subscriptions enable row level security;
  create policy notifications_select on public.notifications for select to authenticated
    using (empfaenger_id = (select auth.uid()));
  create policy notifications_update on public.notifications for update to authenticated
    using (empfaenger_id = (select auth.uid())) with check (empfaenger_id = (select auth.uid()));
  create policy push_subscriptions_eigene on public.push_subscriptions for all to authenticated
    using (profile_id = (select auth.uid())) with check (profile_id = (select auth.uid()));
  grant usage on schema public to anon, authenticated, service_role;
  grant all on public.notifications, public.push_subscriptions to authenticated, service_role;
  grant select on public.profiles to authenticated;

  create function public.jwt_rolle() returns text language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'user_role' $$;
  create function public.notification_update_schutz() returns trigger language plpgsql
    security definer set search_path = public, pg_temp as $$
  begin
    if public.jwt_rolle() is null then return new; end if;
    if new.push_gesendet_am is distinct from old.push_gesendet_am then
      raise exception 'Nur gelesen_am/bestaetigt_am' using errcode = '42501'; end if;
    return new;
  end $$;
  create trigger trg_00_schutz before update on public.notifications
    for each row execute function public.notification_update_schutz();

  -- L etat MESURE le 24.09 : l ancienne signature, ouverte a authenticated.
  create function public.notification_upsert(p_empfaenger uuid, p_typ text, p_prioritaet public.notification_prioritaet,
    p_titel text, p_text text default null, p_ziel jsonb default null, p_quelle_id text default null)
    returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
  declare v_id uuid;
  begin
    insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ziel, quelle_id)
    values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ziel, p_quelle_id) returning id into v_id;
    return v_id;
  end $$;
  create function public.benachrichtige_profil(p_empfaenger uuid, p_typ text, p_prioritaet public.notification_prioritaet,
    p_titel text, p_text text default null, p_ref_tabelle text default null, p_ref_id uuid default null)
    returns uuid language sql security definer set search_path = public, pg_temp as $$
    insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text) values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text) returning id $$;
  create function public.benachrichtige_mitarbeiter(p_mitarbeiter uuid, p_typ text, p_prioritaet public.notification_prioritaet,
    p_titel text, p_text text default null, p_ref_tabelle text default null, p_ref_id uuid default null)
    returns int language sql security definer set search_path = public, pg_temp as $$ select 0 $$;
  create function public.benachrichtige_rolle(p_rolle public.rolle, p_typ text, p_prioritaet public.notification_prioritaet,
    p_titel text, p_text text default null, p_ref_tabelle text default null, p_ref_id uuid default null)
    returns int language sql security definer set search_path = public, pg_temp as $$ select 0 $$;
  grant execute on all functions in schema public to authenticated, service_role;

  insert into public.profiles (id, role) values
    ('${A}', 'mitarbeiter'), ('${B}', 'mitarbeiter'), ('${DISPO}', 'disposition');
  -- l arriere : deux avis du 12.09 jamais pousses
  insert into public.notifications (empfaenger_id, typ, titel, created_at)
    values ('${A}', 'schicht_zuweisung', 'Alt', now() - interval '12 days'),
           ('${DISPO}', 'fz_tuev', 'Alt', now() - interval '10 days');
`;

// Les deux « create extension » de l horloge : PGlite n a ni pg_cron ni pg_net.
const UHR_OHNE_EXTENSION = UHR.replace(/^create extension[^;]*;$/gim, "-- (banc) extension retiree");

const CRON_DECOR = `
  create schema cron;
  create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text, active boolean default true);
  create table cron.job_run_details (runid bigserial primary key, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$
    insert into cron.job (jobname, schedule, command) values (job_name, schedule, command)
    on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command
    returning jobid $$;
`;
const NET_DECOR = `
  create schema net;
  create table net.aufrufe (id bigserial primary key, url text, body jsonb, headers jsonb, timeout int);
  create table net._http_response (id bigint primary key, status_code int, timed_out boolean, error_msg text);
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}',
    headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$
    insert into net.aufrufe (url, body, headers, timeout) values (url, body, headers, timeout_milliseconds) returning id $$;
  grant usage on schema net to anon, authenticated;
`;

let db;
const q = async (sql, params) => (await db.query(sql, params)).rows;
const eins = async (sql, params) => (await q(sql, params))[0];
/** Joue `fn` sous l identite d un compte connecte, puis rend la main. */
async function als(uid, fn) {
  await db.exec("set role authenticated");
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid || ""]);
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub', '', false)");
  }
}
const darf = async (rolle, fn) => (await eins(`select has_function_privilege($1, $2, 'execute') as d`, [rolle, fn])).d;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  await db.exec(ZUSTELLUNG);
}, 60000);
afterAll(async () => { if (db) await db.close(); });

// ------------------------------------------------------------
describe("① les portes d ecriture se referment", () => {
  it("authenticated n execute plus notification_upsert ni benachrichtige_*, service_role oui", async () => {
    const upsert = "public.notification_upsert(uuid,text,public.notification_prioritaet,text,text,jsonb,text,uuid,boolean)";
    expect(await darf("authenticated", upsert)).toBe(false);
    expect(await darf("service_role", upsert)).toBe(true);
    for (const f of ["benachrichtige_profil(uuid,text,public.notification_prioritaet,text,text,text,uuid)",
      "benachrichtige_mitarbeiter(uuid,text,public.notification_prioritaet,text,text,text,uuid)",
      "benachrichtige_rolle(public.rolle,text,public.notification_prioritaet,text,text,text,uuid)"]) {
      expect(await darf("authenticated", "public." + f), f).toBe(false);
      expect(await darf("anon", "public." + f), f).toBe(false);
    }
    // les anciennes surcharges (7 puis 8 arguments) n existent plus : une
    // surcharge survivante garderait son EXECUTE ouvert a authenticated, et
    // PostgREST ne saurait plus laquelle resoudre.
    const alt = await eins(`select count(*)::int as n from pg_proc where proname = 'notification_upsert'`);
    expect(alt.n).toBe(1);
  });

  // ------------------------------------------------------------
  //  LA REPRISE NE FAIT PAS VIBRER LES TELEPHONES (p_vor_start).
  //
  //  La fonction de bord `backfill` (phase 3) verse le KV dans la table :
  //  2 083 avis au staging, 94 en production. Chaque ligne y naissait
  //  `push_gesendet_am` NULL, donc RECLAMEE par le tic de la minute. Le
  //  `created_at` d origine qu elle reporte ensuite ne protege pas : il est
  //  pose par un UPDATE qui SUIT l insertion (le tic peut prendre la ligne
  //  entre les deux) et il manque aux entrees KV qui n en portent pas.
  //  Le solde de l arriere de la migration, lui, ne vaut qu UNE FOIS.
  // ------------------------------------------------------------
  it("p_vor_start : la ligne nait deja livree, et le tic ne la reclame jamais", async () => {
    const neu = await eins(`select public.notification_upsert($1, 'reprise', 'info', 'Aus dem KV', null, null, 'kv:nx-1', null, true) as id`, [A]);
    const l = await eins(`select push_gesendet_am, push_ergebnis from public.notifications where id = $1`, [neu.id]);
    expect(l.push_gesendet_am, "une reprise nait livree").not.toBeNull();
    expect(l.push_ergebnis).toBe("vor_start");
    // sans le drapeau, la meme ligne est bien a pousser (le banc prouve les DEUX
    // branches : sinon il resterait vert si la fonction marquait tout).
    const roh = await eins(`select public.notification_upsert($1, 'reprise', 'info', 'Frisch', null, null, 'kv:nx-2', null) as id`, [A]);
    const m = await eins(`select push_gesendet_am from public.notifications where id = $1`, [roh.id]);
    expect(m.push_gesendet_am).toBeNull();
  });

  it("p_vor_start tient aussi quand la reprise est REJOUEE sur une ligne changee", async () => {
    await q(`select public.notification_upsert($1, 'reprise', 'info', 'V1', null, null, 'kv:nx-3', null, true)`, [A]);
    const id = (await eins(`select public.notification_upsert($1, 'reprise', 'info', 'V2', null, null, 'kv:nx-3', null, true) as id`, [A])).id;
    const l = await eins(`select titel, push_gesendet_am, push_ergebnis from public.notifications where id = $1`, [id]);
    expect(l.titel).toBe("V2");                       // le contenu a bien change
    expect(l.push_gesendet_am, "la branche `do update` remet a zero sans le drapeau").not.toBeNull();
    expect(l.push_ergebnis).toBe("vor_start");
  });

  it("sans quelle_id non plus, la reprise ne passe pas en file d envoi", async () => {
    const id = (await eins(`select public.notification_upsert($1, 'reprise', 'info', 'Ohne Quelle', null, null, null, null, true) as id`, [A])).id;
    const l = await eins(`select push_gesendet_am, push_ergebnis from public.notifications where id = $1`, [id]);
    expect(l.push_gesendet_am).not.toBeNull();
    expect(l.push_ergebnis).toBe("vor_start");
  });

  it("l INDEX du plafond d un auteur existe (le compte tourne a chaque passage par notify)", async () => {
    const i = await eins(`select count(*)::int as n from pg_indexes
      where schemaname = 'public' and indexname = 'notifications_absender_zeit_idx'`);
    expect(i.n).toBe(1);
  });

  it("les fonctions de service ne sont ouvertes qu a service_role, le tic a personne", async () => {
    for (const f of ["push_dispatch_tor(text,text)", "push_faellige_beanspruchen(integer)",
      "push_ergebnis_melden(uuid,timestamp with time zone,uuid[],text)", "push_uhr_melden(boolean,text,jsonb)",
      "push_endpoint_erlaubt(text)"]) {
      expect(await darf("authenticated", "public." + f), f).toBe(false);
      expect(await darf("anon", "public." + f), f).toBe(false);
      expect(await darf("service_role", "public." + f), f).toBe(true);
    }
    for (const r of ["anon", "authenticated", "service_role"])
      expect(await darf(r, "public.push_uhr_ticken(boolean)"), r).toBe(false);
    for (const f of ["push_geraet_eintragen(text,text,text,text,boolean)", "push_geraet_austragen(text)",
      "push_kette_bereit()", "push_probe_anfordern(text,text,text)"]) {
      expect(await darf("authenticated", "public." + f), f).toBe(true);
      expect(await darf("anon", "public." + f), f).toBe(false);
    }
  });

  it("un compte connecte ne peut plus ecrire push_subscriptions a la main, ni TRUNCATE", async () => {
    const e1 = await als(A, () => fehler(db.query(
      `insert into public.push_subscriptions (profile_id, endpoint, keys) values ($1, $2, '{}')`, [A, EP_A])));
    expect(e1).toMatch(/permission denied/);
    const e2 = await als(A, () => fehler(db.exec("truncate public.notifications")));
    expect(e2).toMatch(/permission denied/);
  });

  it("push_uhr est fermee a tous les clients, et porte sa classe", async () => {
    const e = await als(A, () => fehler(db.query("select * from public.push_uhr")));
    expect(e).toMatch(/permission denied/);
    const k = await eins(`select klasse from public.tabellen_klassen where tabelle = 'push_uhr'`);
    expect(k.klasse).toBe("system");
  });
});

// ------------------------------------------------------------
describe("② l appareil s enregistre par la porte serveur", () => {
  it("adresse inconnue ou cles invalides : refus", async () => {
    const e1 = await als(A, () => fehler(db.query(
      "select public.push_geraet_eintragen($1, $2, $3, 'ua', true)", ["https://evil.example.com/x/yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy", P256, AUTH])));
    expect(e1).toMatch(/unbekannter Push-Dienst/);
    const e2 = await als(A, () => fehler(db.query(
      "select public.push_geraet_eintragen($1, $2, $3, 'ua', true)", [EP_A, "kurz", AUTH])));
    expect(e2).toMatch(/Schlüssel ungültig/);
    const e3 = await als(null, () => fehler(db.query(
      "select public.push_geraet_eintragen($1, $2, $3, 'ua', true)", [EP_A, P256, AUTH])));
    expect(e3).toMatch(/nicht angemeldet/);
  });

  it("sans consentement, un appareil inconnu n entre pas ; avec, il entre ; rejoue, il reste « aktiv »", async () => {
    const r0 = await als(A, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua', false) as r", [EP_A, P256, AUTH]));
    expect(r0.r).toBe("frei");
    const r1 = await als(A, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua', true) as r", [EP_A, P256, AUTH]));
    expect(r1.r).toBe("eingetragen");
    const r2 = await als(A, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua2', false) as r", [EP_A, P256, AUTH]));
    expect(r2.r).toBe("aktiv");
  });

  it("chacun ne lit que ses lignes (RLS)", async () => {
    const vuA = await als(A, () => q("select endpoint from public.push_subscriptions"));
    expect(vuA.map((x) => x.endpoint)).toEqual([EP_A]);
    const vuB = await als(B, () => q("select endpoint from public.push_subscriptions"));
    expect(vuB).toEqual([]);
  });

  it("l appareil change de mains : la ligne de A part toujours, celle de B n entre qu avec son accord", async () => {
    const r1 = await als(B, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua', false) as r", [EP_A, P256, AUTH]));
    expect(r1.r).toBe("frei");
    const reste = await eins("select count(*)::int as n from public.push_subscriptions where endpoint = $1", [EP_A]);
    expect(reste.n).toBe(0);
    const r2 = await als(B, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua', true) as r", [EP_A, P256, AUTH]));
    expect(r2.r).toBe("eingetragen");
    // A reprend l appareil par son geste
    await als(A, () => q("select public.push_geraet_eintragen($1, $2, $3, 'ua', true)", [EP_A, P256, AUTH]));
    const porteur = await eins("select profile_id from public.push_subscriptions where endpoint = $1", [EP_A]);
    expect(porteur.profile_id).toBe(A);
  });

  it("un abonnement refuse par le service push (autre cle VAPID) : « abgelehnt » tant que l appareil presente les memes cles", async () => {
    await q("update public.push_subscriptions set abgelehnt_am = now() where endpoint = $1", [EP_A]);
    const r1 = await als(A, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua', false) as r", [EP_A, P256, AUTH]));
    expect(r1.r).toBe("abgelehnt");
    const neuP256 = "B" + "z".repeat(86);
    const r2 = await als(A, () => eins("select public.push_geraet_eintragen($1, $2, $3, 'ua', false) as r", [EP_A, neuP256, AUTH]));
    expect(r2.r).toBe("aktiv");
    const z = await eins("select abgelehnt_am, keys ->> 'p256dh' as p from public.push_subscriptions where endpoint = $1", [EP_A]);
    expect(z.abgelehnt_am).toBeNull();
    expect(z.p).toBe(neuP256);
  });

  it("austragen ne retire que SA ligne", async () => {
    await als(B, () => q("select public.push_geraet_eintragen($1, $2, $3, 'ua', true)", [EP_B, P256, AUTH]));
    const n0 = await als(A, () => eins("select public.push_geraet_austragen($1) as n", [EP_B]));
    expect(n0.n).toBe(0);
    const n1 = await als(B, () => eins("select public.push_geraet_austragen($1) as n", [EP_B]));
    expect(n1.n).toBe(1);
  });
});

// ------------------------------------------------------------
describe("③ un avis identique ne redevient pas « a pousser »", () => {
  const up = (titel, texte = "t") => eins(`select public.notification_upsert($1, 'tankbeleg_mahnung', 'wichtig', $2, $3, null, 'tb:1', $4) as id`,
    [A, titel, texte, DISPO]);

  it("reemission identique : meme id, pas de remise a zero ; contenu change : remise a zero", async () => {
    const x = await up("Tankbeleg fehlt");
    await q("update public.notifications set push_gesendet_am = now(), push_ergebnis = 'gesendet', gelesen_am = now() where id = $1", [x.id]);
    const y = await up("Tankbeleg fehlt");
    expect(y.id).toBe(x.id);
    const nachIdent = await eins("select push_gesendet_am, gelesen_am, absender_id from public.notifications where id = $1", [x.id]);
    expect(nachIdent.push_gesendet_am).not.toBeNull();
    expect(nachIdent.gelesen_am).not.toBeNull();
    expect(nachIdent.absender_id).toBe(DISPO);
    const z = await up("Tankbeleg fehlt", "zweite Mahnung");
    expect(z.id).toBe(x.id);
    const nachAend = await eins("select push_gesendet_am, gelesen_am, push_ergebnis from public.notifications where id = $1", [x.id]);
    expect(nachAend.push_gesendet_am).toBeNull();
    expect(nachAend.gelesen_am).toBeNull();
    expect(nachAend.push_ergebnis).toBeNull();
  });

  it("un avis retire qui revient a l identique redevient un avis", async () => {
    await q("update public.notifications set zurueckgezogen_am = now(), push_gesendet_am = now() where quelle_id = 'tb:1'");
    await up("Tankbeleg fehlt", "zweite Mahnung");
    const r = await eins("select zurueckgezogen_am, push_gesendet_am from public.notifications where quelle_id = 'tb:1'");
    expect(r.zurueckgezogen_am).toBeNull();
    expect(r.push_gesendet_am).toBeNull();
  });

  it("un client ne touche pas l etat de livraison de ses propres avis", async () => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ user_role: "mitarbeiter" })]);
    const e = await als(A, () => fehler(db.query(
      "update public.notifications set push_versuche = 9 where quelle_id = 'tb:1'")));
    await db.query("select set_config('request.jwt.claims', '', false)");
    expect(e).toMatch(/Nur gelesen_am/);
  });
});

// ------------------------------------------------------------
describe("④ prendre, rendre compte, reprendre", () => {
  let abo;
  beforeAll(async () => {
    await q("delete from public.notifications");
    abo = (await eins("select id from public.push_subscriptions where endpoint = $1", [EP_A])).id;
    await q(`insert into public.notifications (empfaenger_id, typ, titel) values ($1, 'schicht_zuweisung', 'Neu'), ($2, 'nachricht', 'Ohne Abo')`, [A, B]);
  });

  it("deux prises : la seconde ne rend rien (reservation), seul l avis avec appareil est pris", async () => {
    const p1 = await q("select * from public.push_faellige_beanspruchen(50)");
    expect(p1.map((x) => x.titel)).toEqual(["Neu"]);
    expect(p1[0].inhalt).toBeNull();
    const p2 = await q("select * from public.push_faellige_beanspruchen(50)");
    expect(p2).toEqual([]);
  });

  it("un echec passager : seuls les appareils manques restent, avec un delai ; le quatrieme echec clot", async () => {
    const n = await eins("select id, created_at from public.notifications where titel = 'Neu'");
    const r1 = await eins("select public.push_ergebnis_melden($1, $2, $3, null) as r", [n.id, n.created_at, [abo]]);
    expect(r1.r).toBe("spaeter");
    const s1 = await eins("select push_versuche, push_rest, push_naechster_versuch > now() as plus_tard, push_gesendet_am from public.notifications where id = $1", [n.id]);
    expect(s1.push_versuche).toBe(1);
    expect(s1.push_rest).toEqual([abo]);
    expect(s1.plus_tard).toBe(true);
    expect(s1.push_gesendet_am).toBeNull();
    // pas repris avant son heure
    expect(await q("select * from public.push_faellige_beanspruchen(50)")).toEqual([]);
    for (const attendu of ["spaeter", "spaeter", "fehlgeschlagen"]) {
      const r = await eins("select public.push_ergebnis_melden($1, $2, $3, null) as r", [n.id, n.created_at, [abo]]);
      expect(r.r).toBe(attendu);
    }
    const fin = await eins("select push_ergebnis, push_gesendet_am from public.notifications where id = $1", [n.id]);
    expect(fin.push_ergebnis).toBe("fehlgeschlagen");
    expect(fin.push_gesendet_am).not.toBeNull();
  });

  it("un avis dont le contenu change pendant le tour n est pas marque « envoye » a tort", async () => {
    await q(`insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'tausch_anfrage', 'V1', 'ta:1')`, [A]);
    const [pris] = await q("select * from public.push_faellige_beanspruchen(50)");
    expect(pris.titel).toBe("V1");
    await q(`select public.notification_upsert($1, 'tausch_anfrage', 'info', 'V2', null, null, 'ta:1', null)`, [A]);
    const r = await eins("select public.push_ergebnis_melden($1, $2, null, null) as r", [pris.id, pris.stand]);
    expect(r.r).toBe("veraendert");
    const [repris] = await q("select * from public.push_faellige_beanspruchen(50)");
    expect(repris.titel).toBe("V2");
    const ok = await eins("select public.push_ergebnis_melden($1, $2, null, null) as r", [repris.id, repris.stand]);
    expect(ok.r).toBe("erledigt");
  });
});

// ------------------------------------------------------------
describe("⑤ le secret nait dans la base ; la signature se verifie ; le tic ne l envoie pas", () => {
  it("un seul secret, ne par la migration, et aucun litteral dans le texte", async () => {
    const s = await eins("select count(*)::int as n, min(length(secret))::int as l from vault.secrets where name = 'push_dispatch_secret'");
    expect(s.n).toBe(1);
    expect(s.l).toBe(64);
    expect(ohneKommentare(ZUSTELLUNG)).toMatch(/vault\.create_secret\(\s*encode\(extensions\.gen_random_bytes\(32\)/);
    expect(ohneKommentare(ZUSTELLUNG + UHR)).not.toMatch(/create_secret\(\s*'/);
  });

  it("push_dispatch_tor : la bonne signature passe, une fausse, une vieille ou une future non", async () => {
    const jetzt = Math.floor(Date.now() / 1000);
    const sig = async (t) => (await eins(`select encode(extensions.hmac($1::text, (select secret from vault.secrets where name = 'push_dispatch_secret'), 'sha256'), 'hex') as s`, [String(t)])).s;
    const tor = async (t, s) => (await eins("select public.push_dispatch_tor($1, $2) as ok", [String(t), s])).ok;
    expect(await tor(jetzt, await sig(jetzt))).toBe(true);
    expect(await tor(jetzt, "0".repeat(64))).toBe(false);
    expect(await tor(jetzt - 300, await sig(jetzt - 300))).toBe(false);
    expect(await tor(jetzt + 300, await sig(jetzt + 300))).toBe(false);
    expect(await tor("abc", await sig(jetzt))).toBe(false);
  });

  it("le tic : « aus » tant que l interrupteur est bas ; puis il dit ce qui manque, dans l ordre", async () => {
    expect((await eins("select public.push_uhr_ticken() as r")).r).toBe("aus");
    await q("update public.push_uhr set aktiv = true");
    await q(`insert into public.notifications (empfaenger_id, typ, titel) values ($1, 'schicht_zuweisung', 'Tic')`, [A]);
    expect((await eins("select public.push_uhr_ticken() as r")).r).toBe("url_fehlt");
    await q("update public.push_uhr set dispatch_url = 'https://abcdefghijklmnopqrst.supabase.co/functions/v1/push-dispatch'");
    expect((await eins("select public.push_uhr_ticken() as r")).r).toBe("pg_net_fehlt");
    await db.exec(NET_DECOR);
    expect((await eins("select public.push_uhr_ticken() as r")).r).toBe("aufgerufen");
    // un second tic dans la minute, sans pouls rendu : pas de second appel
    expect((await eins("select public.push_uhr_ticken() as r")).r).toBe("laeuft");
    const appels = await q("select headers, body, url from net.aufrufe");
    expect(appels.length).toBe(1);
    const h = appels[0].headers;
    expect(Object.keys(h).sort()).toEqual(["Content-Type", "x-push-sig", "x-push-zeit"]);
    const geheim = (await eins("select secret from vault.secrets where name = 'push_dispatch_secret'")).secret;
    expect(JSON.stringify(appels)).not.toContain(geheim);
    expect((await eins("select public.push_dispatch_tor($1, $2) as ok", [h["x-push-zeit"], h["x-push-sig"]])).ok).toBe(true);
    expect(appels[0].body).toEqual({ probe: false });
  });

  it("interrupteur bas, sonde demandee : l appel part en SONDE, aucun avis n est pris ni range", async () => {
    await q("update public.push_uhr set aktiv = false, letzter_aufruf = null, letzte_anfrage = null");
    await q(`insert into public.notifications (empfaenger_id, typ, titel) values ($1, 'schicht_zuweisung', 'Pendant la sonde')`, [A]);
    const vorher = (await eins("select count(*)::int as n from net.aufrufe")).n;
    expect((await eins("select public.push_uhr_ticken(true) as r")).r).toBe("probe");
    const letzter = await eins("select body from net.aufrufe order by id desc limit 1");
    expect(letzter.body).toEqual({ probe: true });
    expect((await eins("select count(*)::int as n from net.aufrufe")).n).toBe(vorher + 1);
    const n = await eins("select push_gesendet_am, push_ergebnis from public.notifications where titel = 'Pendant la sonde'");
    expect(n.push_gesendet_am).toBeNull();
    expect(n.push_ergebnis).toBeNull();
    await q("update public.push_uhr set aktiv = true");
  });

  it("une reponse HTTP en erreur fait tomber le pouls au tic suivant", async () => {
    const u = await eins("select letzte_anfrage from public.push_uhr");
    await q("insert into net._http_response (id, status_code, timed_out) values ($1, 401, false)", [u.letzte_anfrage]);
    await q("update public.push_uhr set letzter_aufruf = now() - interval '2 minutes'");
    await q("select public.push_uhr_ticken()");
    const z = await eins("select letzter_lauf_ok, letzter_grund, letzte_anfrage from public.push_uhr");
    expect(z.letzter_lauf_ok).toBe(false);
    expect(["http_401", "aufgerufen", "probe"]).toContain(z.letzter_grund);
  });
});

// ------------------------------------------------------------
describe("⑥ la disponibilite ne ment pas", () => {
  it("sans horloge planifiee : eingerichtet et bereit sont faux", async () => {
    const b = (await als(A, () => eins("select public.push_kette_bereit() as b"))).b;
    expect(b.uhr).toBe(false);
    expect(b.eingerichtet).toBe(false);
    expect(b.bereit).toBe(false);
  });

  it("l horloge posee : eingerichtet ; bereit seulement apres un tour reussi", async () => {
    await db.exec(CRON_DECOR);
    await db.exec(UHR_OHNE_EXTENSION);
    const job = await q("select jobname, schedule, command from cron.job order by jobname");
    expect(job.map((j) => j.jobname)).toEqual(["push-uhr", "push-uhr-kehraus"]);
    expect(job[0].command).toBe("select public.push_uhr_ticken()");
    let b = (await als(A, () => eins("select public.push_kette_bereit() as b"))).b;
    expect(b.eingerichtet).toBe(true);
    expect(b.bereit).toBe(false);
    await q("select public.push_uhr_ticken()");
    await q("select public.push_uhr_melden(true, 'gesendet', '{}'::jsonb)");
    b = (await als(A, () => eins("select public.push_kette_bereit() as b"))).b;
    expect(b.bereit).toBe(true);
    await q("select public.push_uhr_melden(false, 'vapid_fehlt', null)");
    b = (await als(A, () => eins("select public.push_kette_bereit() as b"))).b;
    expect(b.bereit).toBe(false);
    // l interrupteur baisse : plus rien n est « eingerichtet »
    await q("select public.push_uhr_melden(true, 'gesendet', null)");
    await q("update public.push_uhr set aktiv = false");
    b = (await als(A, () => eins("select public.push_kette_bereit() as b"))).b;
    expect(b.eingerichtet).toBe(false);
    expect(b.bereit).toBe(false);
    await q("update public.push_uhr set aktiv = true");
  });

  it("pg_net n est plus ouvert a authenticated apres l horloge", async () => {
    const u = await eins(`select has_schema_privilege('authenticated', 'net', 'usage') as u`);
    expect(u.u).toBe(false);
  });
});

// ------------------------------------------------------------
describe("⑦ la sonde ne vise que l appelant et SON appareil", () => {
  it("appareil d un autre : kein_abo ; le sien : ok, une fois par minute", async () => {
    await als(B, () => q("select public.push_geraet_eintragen($1, $2, $3, 'ua', true)", [EP_B, P256, AUTH]));
    const r0 = (await als(A, () => eins("select public.push_probe_anfordern($1, 'T', 'x') as r", [EP_B]))).r;
    expect(r0).toEqual({ ok: false, grund: "kein_abo" });
    const r1 = (await als(A, () => eins("select public.push_probe_anfordern($1, 'Josan Cockpit', 'Push funktioniert') as r", [EP_A]))).r;
    expect(r1.ok).toBe(true);
    const r2 = (await als(A, () => eins("select public.push_probe_anfordern($1, 'T', 'x') as r", [EP_A]))).r;
    expect(r2).toEqual({ ok: false, grund: "zu_oft" });
    const probe = await eins("select empfaenger_id, ziel from public.notifications where id = $1", [r1.id]);
    expect(probe.empfaenger_id).toBe(A);
    const aboA = (await eins("select id from public.push_subscriptions where endpoint = $1", [EP_A])).id;
    expect(probe.ziel).toEqual({ nur_abo: aboA });
    const pris = (await q("select * from public.push_faellige_beanspruchen(50)")).find((x) => x.id === r1.id);
    expect(pris.nur_abo).toBe(aboA);
  });
});

// ------------------------------------------------------------
describe("⑧ l arriere est solde une fois", () => {
  it("les avis d avant la chaine sont « vor_start », et rejouer la migration ne solde rien de neuf", async () => {
    const db2 = new PGlite({ extensions: { pgcrypto } });
    try {
      await db2.exec(DECOR);
      await db2.exec(ZUSTELLUNG);
      const alt = (await db2.query("select push_ergebnis, push_gesendet_am is not null as fait from public.notifications")).rows;
      expect(alt.length).toBe(2);
      expect(alt.every((x) => x.push_ergebnis === "vor_start" && x.fait)).toBe(true);
      await db2.query(`insert into public.notifications (empfaenger_id, typ, titel) values ($1, 'x', 'apres')`, [A]);
      await db2.exec(ZUSTELLUNG);
      const neu = (await db2.query("select push_gesendet_am from public.notifications where titel = 'apres'")).rows[0];
      expect(neu.push_gesendet_am).toBeNull();
      const s = (await db2.query("select count(*)::int as n from vault.secrets")).rows[0];
      expect(s.n).toBe(1);
    } finally { await db2.close(); }
  }, 60000);
});

// ------------------------------------------------------------
describe("le texte : chaque fonction neuve est refermee", () => {
  it("security definer ⇒ search_path fixe ⇒ EXECUTE retire a public, anon et authenticated", () => {
    const code = ohneKommentare(ZUSTELLUNG);
    const fonctions = [...code.matchAll(/create or replace function public\.([a-z_]+)\(/g)].map((m) => m[1]);
    expect(fonctions.length).toBeGreaterThanOrEqual(12);
    for (const f of fonctions) {
      const corps = code.slice(code.indexOf(`function public.${f}(`));
      const kopf = corps.slice(0, corps.indexOf("$$"));
      expect(kopf, f).toMatch(/security definer/);
      expect(kopf, f).toMatch(/set search_path = /);
      if (f === "notification_update_schutz") continue; // fonction de declencheur
      expect(code, f).toMatch(new RegExp(`revoke execute on function public\\.${f}\\([^)]*\\) from public, anon, authenticated`));
    }
  });
});
