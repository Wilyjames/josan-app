// Construit le schéma complet (migrations de ROOT) dans PGlite et le sauve (tarball).
import fs from "node:fs"; import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
const ROOT = process.argv[2]; const OUT = process.argv[3];
const MIG = path.join(ROOT, "supabase/migrations");
export const DECOR = `
  create schema if not exists extensions;
  create extension if not exists pgcrypto schema extensions;
  create schema if not exists vault;
  create table vault.secrets (id uuid primary key default gen_random_uuid(), name text unique, description text, secret text not null, created_at timestamptz default now());
  create view vault.decrypted_secrets as select id, name, description, secret as decrypted_secret from vault.secrets;
  create function vault.create_secret(new_secret text, new_name text default null, new_description text default '', new_key_id uuid default null) returns uuid language sql as $$ insert into vault.secrets (name, description, secret) values (new_name, new_description, new_secret) returning id $$;
  create schema if not exists cron;
  create table cron.job (jobid bigserial primary key, schedule text, command text, nodename text default 'localhost', nodeport int default 5432, database text default 'postgres', username text default 'postgres', active boolean default true, jobname text unique);
  create table cron.job_run_details (jobid bigint, runid bigserial primary key, job_pid int, database text, username text, command text, status text, return_message text, start_time timestamptz, end_time timestamptz);
  create function cron.schedule(job_name text, schedule text, command text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (job_name, schedule, command) on conflict (jobname) do update set schedule = excluded.schedule, command = excluded.command returning jobid $$;
  create function cron.unschedule(job_name text) returns boolean language sql as $$ delete from cron.job where jobname = job_name returning true $$;
  create schema if not exists net;
  create table net.http_request_queue (id bigserial primary key, method text, url text, headers jsonb, body bytea, timeout_milliseconds int);
  create table net._http_response (id bigint primary key, status_code int, content_type text, headers jsonb, content text, timed_out boolean, error_msg text, created timestamptz not null default now());
  create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000) returns bigint language sql as $$ insert into net.http_request_queue (method, url, headers, timeout_milliseconds) values ('POST', url, headers, timeout_milliseconds) returning id $$;
  create schema if not exists supabase_migrations;
  create table supabase_migrations.schema_migrations (version text primary key, statements text[], name text);
`;
const ohne = (sql) => sql.replace(/^create extension if not exists pg_(cron|net)\b[^;]*;$/gim, "-- (banc) extension retiree");
const VORHER = { "20260912160000_ln_und_rechnungen_prozesstabellen.sql": "20260912180000_kv_kraftstoff_fuhrpark_je_vorgang_eine_zeile.sql" };
const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(DECOR);
const dateien = fs.readdirSync(MIG).filter((f) => f.endsWith(".sql")).sort()
  .filter((f) => !Object.values(VORHER).includes(f)).flatMap((f) => (VORHER[f] ? [VORHER[f], f] : [f]));
for (const f of dateien) {
  try { await db.exec(ohne(fs.readFileSync(path.join(MIG, f), "utf8"))); }
  catch (e) { console.error(`${f} : ${String(e.message || e).split("\n")[0]}`); process.exit(1); }
}
await db.exec(fs.readFileSync(path.join(ROOT, "supabase/seed.sql"), "utf8"));
const blob = await db.dumpDataDir("gzip");
fs.writeFileSync(OUT, Buffer.from(await blob.arrayBuffer()));
console.log("ok", dateien.length, "migrations");
