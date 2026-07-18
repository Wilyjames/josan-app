-- =============================================================================
-- 20260717000000_baseline_dev.sql — BASELINE DE DÉVELOPPEMENT (idempotente)
-- =============================================================================
-- Simule le minimum de l'environnement Supabase existant pour pouvoir exécuter
-- la suite de migrations sur un Postgres 15+ nu (PGlite en CI, staging vierge).
--
-- RÈGLE DE SÉCURITÉ : ce fichier est strictement idempotent et inoffensif sur
-- la vraie base de production :
--   - il ne crée le schéma auth, auth.users, app_state, profiles et les rôles
--     QUE s'ils n'existent pas déjà (sur la prod ils existent → no-op) ;
--   - il ne modifie ni ne supprime JAMAIS un objet existant (aucun DROP,
--     aucun ALTER destructif, aucun CREATE OR REPLACE sur un objet Supabase).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Rôles Postgres de Supabase (anon / authenticated / service_role).
--    Sur la prod ils existent déjà → chaque bloc est gardé par un IF NOT EXISTS.
-- ---------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then
    create role anon nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then
    create role authenticated nologin;
  end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then
    -- Comme sur Supabase : service_role contourne la RLS (réservé aux Edge Functions).
    create role service_role nologin bypassrls;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 2) Schéma auth minimal (la prod possède le schéma auth complet de Supabase).
--    Sur le VRAI Supabase, le schéma auth et auth.users existent déjà et sont
--    PROTÉGÉS (permission refusée). On enveloppe donc ces créations dans des
--    blocs qui capturent insufficient_privilege → no-op sur Supabase, création
--    normale sur un Postgres nu (PGlite/CI/staging vierge).
-- ---------------------------------------------------------------------------
do $$
begin
  create schema if not exists auth;
exception when insufficient_privilege then null;
end $$;

do $$
begin
  create table if not exists auth.users (
    id uuid primary key,
    email text,
    created_at timestamptz not null default now()
  );
exception when insufficient_privilege then null;
end $$;

-- auth.uid() : identité de l'appelant depuis le claim JWT "sub".
-- Créée UNIQUEMENT si absente (la vraie fonction Supabase ne doit jamais être écrasée).
do $$
begin
  if not exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'auth' and p.proname = 'uid'
  ) then
    execute $f$
      create function auth.uid() returns uuid
      language sql stable
      as $body$
        select (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')::uuid
      $body$;
    $f$;
  end if;
end $$;

-- auth.jwt() : claims JWT complets de la requête courante.
do $$
begin
  if not exists (
    select 1 from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'auth' and p.proname = 'jwt'
  ) then
    execute $f$
      create function auth.jwt() returns jsonb
      language sql stable
      as $body$
        select nullif(current_setting('request.jwt.claims', true), '')::jsonb
      $body$;
    $f$;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3) Table KV historique app_state (window.storage — persistance actuelle v1).
--    Sur la prod elle existe déjà avec ses policies → no-op.
-- ---------------------------------------------------------------------------
create table if not exists public.app_state (
  key text primary key,
  value text,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 4) Table profiles historique (id = auth.users.id) telle qu'utilisée par
--    l'app v1 (AuthGate.jsx : role, drole, mitarbeiter_id texte, aktiv).
--    Sur la prod elle existe déjà → no-op. Les colonnes v2 sont ajoutées
--    séparément par 20260717000002 (ADD COLUMN IF NOT EXISTS).
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  role text,
  drole text,
  mitarbeiter_id text,          -- id KV historique (texte) — remplacé à terme par mitarbeiter_uuid (v2)
  aktiv boolean not null default true,
  created_at timestamptz not null default now()
);
