// ============================================================
//  BUGS-947 · L15 — LE DECOR PGLITE, POSE UNE FOIS.
//
//  Les migrations du depot supposent des extensions et des schemas que
//  Supabase fournit (pgcrypto, vault, pg_cron, pg_net) et que PGlite n'a pas.
//  Ce module les simule juste assez pour que les migrations se JOUENT — il ne
//  simule AUCUNE regle de droit : les policies, les predicats et les
//  permissions sont ceux du depot, joues tels quels.
//
//  Ecrit une fois ici plutot que recopie dans chaque banc : deux copies d'un
//  decor finissent par differer, et alors deux bancs ne mesurent plus la meme
//  base.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

export const MIG = path.join(process.cwd(), "supabase", "migrations");
export const SEED = path.join(process.cwd(), "supabase", "seed.sql");

export const DECOR = `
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
export const ohneSupabaseExtension = (sql) =>
  sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
/** Les migrations, DANS L'ORDRE DE LEURS NOMS, et rien d'autre.
 *
 *  24.10.2026 · LOT T10 — IL Y AVAIT ICI UNE TABLE QUI EN REORDONNAIT DEUX,
 *  sans un mot pour dire pourquoi : elle faisait jouer la migration
 *  20260912180000 avant la 20260912160000. Le motif, retrouve en la retirant :
 *  160000 travaille `public.tankbeleg_zuordnungen` de sa ligne 644 a sa ligne
 *  1048 sans jamais la creer, et sa creatrice est 180000, qui porte un nom plus
 *  grand et passe donc APRES. Sur une vraie base, `supabase db reset` mourait
 *  a la 644 — mais pas ici, parce que cette table redressait l'ordre pour le
 *  banc SEUL. Un contournement dans le decor rendait la chaine verte et
 *  laissait le defaut entier dehors ; il etait en outre recopie a la main dans
 *  21 bancs, chacun en silence.
 *
 *  LA CAUSE EST CORRIGEE, le contournement n'a plus d'objet :
 *  20260912155000_t10_tankbeleg_zuordnungen_vor_ihrem_nachbarn.sql rend la
 *  table a 160000 avant qu'elle n'en ait besoin. L'ordre des noms suffit, et
 *  c'est le SEUL ordre qu'une vraie base applique — donc le seul que ce decor
 *  a le droit de jouer : un banc qui en jouerait un autre mesurerait une base
 *  que personne ne produira jamais.
 *  Tenu par src/__tests__/lauf4/t10-lohn-miroir-und-migrationsordnung.test.js ③④. */
export function migrationsListe() {
  return fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort();
}

/** Joue un fichier de migration, et NOMME celui qui tombe. */
export async function spielen(db, f) {
  try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
  catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
}

/** LES DROITS DE TABLE QUE SUPABASE POSE PAR DEFAUT, et que les migrations ne
 *  portent donc pas. C'est EXACTEMENT pour cela que la RLS compte : la porte
 *  REST est grande ouverte, seule la policy juge. */
export async function supabaseTischrechte(db) {
  await db.exec(`
    grant usage on schema public to authenticated, anon;
    grant select, insert, update, delete on all tables in schema public to authenticated;
  `);
}
