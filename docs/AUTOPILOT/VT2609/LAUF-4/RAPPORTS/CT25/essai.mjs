// Essai ct25.json sur PGlite : schéma minimal, les 17 migrations telles quelles, puis chaque clé.
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs'; import path from 'node:path';
const [,, dir, qfile] = process.argv;
const db = new PGlite();
await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema supabase_migrations; create table supabase_migrations.schema_migrations(version text primary key);
create table public.profiles(id uuid primary key);
create table public.app_state(key text primary key, value jsonb, updated_at timestamptz);
create table public.app_state_eigen_spec(grundschluessel text primary key, spec jsonb, notiz text);
create table public.app_state_lesematrix(grundschluessel text primary key, permission text, scharf boolean, notiz text);
create table public.tabellen_klassen(tabelle text primary key, klasse text, begruendung text, quelle_key text, ordnung int, geaendert_am timestamptz);
create table public.app_state_feldprojektion(grundschluessel text primary key, form jsonb);
insert into public.app_state_feldprojektion values ('app:stammdaten', '{"teile":{"mitarbeiter":{"element":{"teile":{"vertrag":{"x":1}}}}}}');
create table public.monatsabschluesse(id text primary key, daten jsonb);
alter default privileges revoke execute on functions from public; -- PGlite : effet des revokes antérieurs de la prod (20260912260000, 20261031123720, 137500/137600, 20261027040785)
set check_function_bodies = off;`);
const Q = JSON.parse(fs.readFileSync(qfile, 'utf8'));
const run = async (tag) => { console.log('--', tag); for (const [k, q] of Object.entries(Q)) {
  try { const r = await db.query(q); console.log(k, JSON.stringify(r.rows[0])); } catch (e) { console.log(k, 'ERREUR', e.message); } } };
await run('monde vide (avant migrations)');
for (const f of fs.readdirSync(dir).sort()) {
  try { await db.exec(fs.readFileSync(path.join(dir, f), 'utf8')); await db.query('insert into supabase_migrations.schema_migrations values ($1)', [f.slice(0, 14)]); }
  catch (e) { console.log('migration', f, 'ERREUR', e.message); }
}
await run('après les 17 migrations');
await db.exec(`grant execute on function public.push_erreichbarkeit() to anon; create or replace function public.app_state_vorschuss_garde() returns trigger language plpgsql as $$ begin return new; end $$;`);
await run('monde faussé (anon rouvert, garde vorschuss remplacée invoker sans config)');
