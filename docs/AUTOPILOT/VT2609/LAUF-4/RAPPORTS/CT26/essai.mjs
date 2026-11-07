// Essai ctd sur PGlite : schéma minimal, migrations passées (dossiers), chaque clé lue à chaque étape.
// usage : node essai.mjs <fichier requêtes> <dossier sql> [<dossier sql> ...]   (lancé depuis le dépôt)
import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs'; import path from 'node:path';
const [,, qfile, ...dirs] = process.argv;
const db = new PGlite();
await db.exec(`
create role anon; create role authenticated; create role service_role;
create schema auth; create function auth.uid() returns uuid language sql stable as $$ select null::uuid $$;
create schema supabase_migrations; create table supabase_migrations.schema_migrations(version text primary key);
create table public.profiles(id uuid primary key);
create table public.app_state(key text primary key, value jsonb, updated_at timestamptz);
create table public.app_state_eigen_spec(grundschluessel text primary key, spec jsonb, notiz text);
create table public.app_state_lesematrix(grundschluessel text primary key, permission text, scharf boolean, notiz text);
create table public.tabellen_klassen(tabelle text primary key, klasse text, begruendung text, quelle_key text, ordnung int, geaendert_am timestamptz);
create table public.app_state_feldprojektion(grundschluessel text primary key, form jsonb);
create table public.monatsabschluesse(id text primary key, daten jsonb);
alter default privileges revoke execute on functions from public; -- PGlite : comme les revokes antérieurs de la prod
set check_function_bodies = off;`);
const Q = JSON.parse(fs.readFileSync(qfile, 'utf8'));
const run = async (tag) => { console.log('--', tag); for (const [k, q] of Object.entries(Q)) {
  try { const r = await db.query(q); console.log(k, JSON.stringify(r.rows[0])); } catch (e) { console.log(k, 'ERREUR', e.message); } } };
await run('avant');
for (const d of dirs) for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.sql')).sort()) {
  try { await db.exec(fs.readFileSync(path.join(d, f), 'utf8')); await db.query('insert into supabase_migrations.schema_migrations values ($1)', [f.slice(0, 14)]); }
  catch (e) { console.log('migration', f, 'ERREUR', e.message); } }
await run('après');
const faux = process.env.FAUX; if (faux) { await db.exec(faux); await run('faussé'); }
