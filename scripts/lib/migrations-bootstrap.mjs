// =============================================================================
// scripts/lib/migrations-bootstrap.mjs — LA procédure de reconstruction d'une
// base depuis supabase/migrations (M01/M04, audit Welle 2, 26.10.2026)
// =============================================================================
// Une seule source pour les deux bancs (scripts/db-test.mjs, scripts/db-apply.mjs)
// et pour toute reconstruction à blanc. Deux écarts au simple « ordre des noms » :
//
// 1) L'ORDRE RÉEL DE LA PRODUCTION. 20260912160000 (LN et Rechnungen) COMPLÈTE
//    tankbeleg_zuordnungen, que 20260912180000 (Kraftstoff) POSE. Nées dans le
//    même commit, reçues Kraftstoff d'abord ; le registre porte déjà les deux
//    versions, on ne renomme donc pas (règle : jamais renommer une migration
//    appliquée). Les échecs en cascade (ln_anfrage_mahnungen de 20261016150000)
//    venaient de là.
// 2) LE DÉCOR SUPABASE. Vault, pg_cron, pg_net et le registre des migrations
//    existent sur la plateforme, pas dans un Postgres nu (PGlite). On pose des
//    doublures minimales ; les « create extension pg_cron/pg_net » sont retirés
//    du texte joué, le reste est le SQL du dépôt, à l'octet.
//
// Sur un vrai Postgres Supabase (projet neuf) : jouer les fichiers dans l'ordre
// de migrationsReihenfolge() — voir docs/DB-BOOTSTRAP.md.
// =============================================================================
import { readdir } from "node:fs/promises";

// clé : migration à jouer APRÈS la valeur (ordre de la production).
export const VORHER = {
  "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql",
  // 24.12. : 658000 benennt zwei Funktionen um, die erst 661000 und 661100 anlegen ; in der Produktion lief sie danach.
  "20261223661200_planspiel_stopp_saetze_1223.sql": "20261223658000_name_digitaler_zwilling_1224.sql",
  // 24.12. (SRV2) : drei Beschleunigungen (651000, 652000, 655000) liefen in der Produktion VOR der Datei, die dieselbe Funktion ergänzt ; in Nummernfolge finden sie ihren Text nicht mehr und fielen still aus.
  "20261223152100_ablauf_glocken_sperre_1223.sql": "20261223651000_dok_ablauf_schnell_1223.sql",
  "20261223149000_planspiel_fassung_alle_profile_1223.sql": "20261223652000_schutz_karte_gemerkt_1223.sql",
  "20261223149100_planspiel_alles_lesen_1_1223.sql": "20261223655000_frist_wirkung_aus_200_1223.sql",
};

/** L'ordre de la production, quand il n'est pas celui des noms : 20261223213000 (h98) remplace en entier une fonction que 20261223160000 (h97b)
 *  ne fait que compléter. Posée après, elle refuse (« corps inconnu ») ; posée avant, les deux tiennent. */
export const NACH = { "20261223213000_zwilling_stopp_haelt.sql": ["20261223160000_planspiel_rechte_1223.sql", "20261223160100_planspiel_freigabe_1223.sql", "20261223160200_planspiel_stopp_saetze_1223.sql"] };
export const nachher = (liste) => Object.entries(NACH).reduce((l, [vor, spaet]) => (l.includes(vor) ? l.filter((f) => !spaet.includes(f)).flatMap((f) => (f === vor ? [f, ...spaet.filter((x) => l.includes(x))] : [f])) : l), liste);
export async function migrationsReihenfolge(dir) {
  const alle = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const [nach, vor] of Object.entries(VORHER)) {
    if (!alle.includes(nach) || ![vor].flat().every((v) => alle.includes(v))) throw new Error(`migrations-bootstrap : ${nach} / ${vor} introuvable`);
  }
  const vorgezogen = Object.values(VORHER).flat();
  return nachher(alle
    .filter((f) => !vorgezogen.includes(f))
    .flatMap((f) => (VORHER[f] ? [...[VORHER[f]].flat(), f] : [f])));
}

export const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");

// Doublures : Vault en clair, net.http_post retient la requête, cron.schedule
// range une ligne, registre des migrations vide.
export const SUPABASE_DEKOR = `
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

// Les privilèges PAR DÉFAUT d'un projet Supabase neuf (mesurés sur Staging le
// 26.10 dans pg_default_acl, rôle supabase_admin → repris pour postgres comme
// à la création du projet) : tout objet neuf de public est ouvert à anon,
// authenticated et service_role, jusqu'à ce qu'une migration le retire (le
// dépôt le fait depuis 20260827120000 / 20260912070000 / 20260912260000).
// Sans ce décor, un banc PGlite ne voit PAS les droits qu'une table ou une
// fonction a reçus à sa naissance sur la plateforme (la faille D03 en était
// invisible). Les rôles sont créés ici ; la baseline les garde par IF NOT EXISTS.
export const SUPABASE_STANDARDRECHTE = `
  do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if;
    if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin bypassrls; end if;
    -- M04 (Staging 6523842960 : profiles porte 3 policies) : le rôle du hook JWT
    -- existe sur toute la plateforme ; sans lui, 20261026200100 ne pose pas
    -- auth_admin_liest_profile et la reconstruction en a une de moins.
    if not exists (select 1 from pg_roles where rolname = 'supabase_auth_admin') then create role supabase_auth_admin nologin noinherit; end if;
  end $$;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
  alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
  alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
`;
