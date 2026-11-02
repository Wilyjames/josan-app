-- =============================================================================
-- APPLY-ALL-v2.sql — bundle GÉNÉRÉ (ne pas éditer à la main).
-- Concaténation ordonnée des 23 migrations + seed.sql. IDEMPOTENT :
-- validé par double-application sur PGlite (2 passes, 0 erreur) → rejouable
-- sans risque même sur une base partiellement appliquée. app_state intact.
-- Alternative : supabase link + supabase db push.
-- =============================================================================


-- >>>>>>>>>>>>>>>>>>>> 20260717000000_baseline_dev.sql <<<<<<<<<<<<<<<<<<<<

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

-- >>>>>>>>>>>>>>>>>>>> 20260717000001_enums.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717000001_enums.sql — P1 : types énumérés + helper JWT de base
-- =============================================================================
-- Convention PLAN-V2.md §2 : enums Postgres pour tous les statuts métier.
-- Les libellés sont en allemand (langue métier de l'app), snake_case.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) rolle — les 13 profils (PLAN-V2.md §3.1, définition tranchée).
--    La Chefin = un compte geschaeftsfuehrung ; « Mitarbeiter-Sakra » n'est
--    PAS un rôle : il se dérive de mitarbeiter.funktionen @> '{SAKRA}'.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.rolle as enum (
  'administrator',
  'geschaeftsfuehrung',
  'teamleiter',
  'einsatzplaner',
  'einsatzleiter',
  'statistiker',
  'kraftstoff',
  'fuhrpark',
  'verwaltung',
  'lohn',
  'materialwirtschaft',
  'ln_manager',
  'mitarbeiter'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) Statuts d'un Schicht (PLAN-V2.md §2.2).
--    ausfall_bezahlt/unbezahlt : la règle Lohn associée (§2.7) arrive en P7 ;
--    dès P1 ces statuts sortent les heures des agrégats (Schicht ne compte plus).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.schicht_status as enum (
  'geplant',
  'bestaetigt',
  'storniert',
  'ausfall_bezahlt',
  'ausfall_unbezahlt',
  'abgeschlossen'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 3) Statuts d'une Zuweisung (tri-état MA + pendeln, §2.2 / §19 du cahier).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.zuweisung_status as enum (
  'offen',        -- proposé, pas encore de réponse
  'bestaetigt',   -- accepté par le MA (vert ssi bestaetigte_version = version du Schicht)
  'pendeln',      -- en attente de décision (conflit presence, retour WhatsApp à valider…)
  'abgelehnt'     -- refusé par le MA
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 4) Presence (disponibilités du Mitarbeiter, §2.2 / §23 du cahier).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.presence_typ as enum (
  'urlaub',
  'krank',
  'schulung',
  'weg',
  'sonstiges'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.presence_status as enum (
  'beantragt',
  'genehmigt',
  'abgelehnt'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 5) Quelle d'une Bestätigung : via l'app ou retour WhatsApp saisi puis
--    validé par l'Einsatzleiter (§19 du cahier).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.bestaetigung_quelle as enum (
  'app',
  'whatsapp'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 6) Check-in « je suis sur place » (§2.2 — alimente le critère puenktlichkeit).
--    v1 : uniquement depuis l'app, sans GPS. Enum extensible plus tard.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.checkin_quelle as enum (
  'app'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 7) Statuts d'une Baustelle (§2.2).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.baustelle_status as enum (
  'aktiv',
  'abgeschlossen',
  'storniert'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 8) Planungs-Fall : documentation d'un conflit de planification
--    (presence genehmigt × Zuweisung verte, §5 / §19 du cahier).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.planungs_fall_status as enum (
  'offen',
  'entschieden'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 9) Matériel (§2.5) — reproduit l'Excel de l'Einsatzleiter.
--    Statuts alignés sur la v1 (MAT_STATUS de src/lib/woche.js), + 'geplant'
--    (l'Einsatzleiter planifie, la Materialwirtschaft gère les statuts).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.material_richtung as enum (
  'hin',        -- du dépôt vers la Baustelle / le Mitarbeiter
  'rueck',      -- retour vers le dépôt
  'korrektur'   -- correction d'inventaire
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.material_status as enum (
  'geplant',
  'auf_baustelle',
  'bei_mitarbeiter',
  'im_lager',
  'in_rueckgabe',
  'defekt'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 10) Helper JWT : rôle applicatif de l'appelant (claim user_role posé par le
--     Custom Access Token Hook, PLAN-V2.md §3.2). NULL si pas de JWT (service,
--     migrations, RPC security definer) — les triggers de contrôle laissent
--     alors passer : la RLS reste le premier verrou.
-- ---------------------------------------------------------------------------
create or replace function public.jwt_rolle() returns text
language sql stable
as $$
  select nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'user_role'
$$;

grant execute on function public.jwt_rolle() to authenticated, service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717000002_tables_kern.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717000002_tables_kern.sql — P1 : tables du socle de données
-- =============================================================================
-- PLAN-V2.md §2.1 (personnes & accès), §2.2 (Baustellen & planification),
-- §2.5 (matériel), §2.9 (agrégats, geo_cache) + infra (app_config, matrices
-- de droits). Conventions : id uuid pk gen_random_uuid(), created_at /
-- updated_at (trigger, fichier 000004), created_by → profiles, soft-delete
-- deleted_at où l'historique compte.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) app_config — configuration runtime en données (PLAN-V2.md §2 intro).
--    Valeurs par défaut : voir supabase/seed.sql.
-- ---------------------------------------------------------------------------
create table if not exists public.app_config (
  key           text primary key,
  value         jsonb not null,
  geaendert_von uuid references public.profiles (id),
  geaendert_am  timestamptz not null default now()
);
comment on table public.app_config is
  'Configuration runtime (deadline Bestätigung, consommation Bus, Pausenregeln, seuils…) — modifiable par Admin/GF, chaque modif journalisée dans event_log.';

-- ---------------------------------------------------------------------------
-- 2) Matrices de droits en données (PLAN-V2.md §3.2) — éditables par
--    Admin/GF/Teamleiter, chaque modification journalisée (trigger 000003).
-- ---------------------------------------------------------------------------
create table if not exists public.role_permissions (
  rolle      public.rolle not null,
  permission text not null,
  primary key (rolle, permission)
);
comment on table public.role_permissions is
  'Matrice rôle → permission, lue par authorize() dans toutes les policies RLS.';

create table if not exists public.plan_spalten_rechte (
  rolle          public.rolle not null,
  spalte         text not null,
  darf_schreiben boolean not null default true,
  primary key (rolle, spalte)
);
comment on table public.plan_spalten_rechte is
  'Droits d''écriture colonne par colonne sur le planning (schichten/zuweisungen/material) — contrôlés par trigger BEFORE UPDATE (fichier 000005).';

-- ---------------------------------------------------------------------------
-- 2 bis) authorize(permission) — helper central de la RLS (PLAN-V2.md §3.2).
--    Lit role_permissions via le claim JWT user_role. TOUTES les policies
--    l'appellent en sous-select « (select authorize(...)) » pour bénéficier
--    du cache initPlan (une seule évaluation par requête, pas par ligne).
--    SECURITY DEFINER : lisible même si role_permissions est protégée.
--    STABLE : indispensable au cache initPlan.
-- ---------------------------------------------------------------------------
create or replace function public.authorize(p_permission text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.role_permissions rp
    where rp.permission = p_permission
      and rp.rolle::text = public.jwt_rolle()
  );
$$;

grant execute on function public.authorize(text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) mitarbeiter — fiche terrain (PLAN-V2.md §2.1). La variante « Sakra »
--    n'est pas un rôle : funktionen @> '{SAKRA}'.
-- ---------------------------------------------------------------------------
create table if not exists public.mitarbeiter (
  id               uuid primary key default gen_random_uuid(),
  name             text not null,
  tel              text,
  email            text,
  start_adresse    text,
  geo              jsonb,                      -- {lat, lon} géocodé (Kraftstoff)
  funktionen       text[] not null default '{}',
  eintritt         date,
  austritt         date,
  aktiv            boolean not null default true,
  planbar          boolean not null default true,  -- dérivé par trigger documents (P5)
  zuverlaessigkeit numeric,                        -- note auto (P5) — visibilité restreinte §3.3
  quelle           text not null default 'app',    -- 'app' | 'migration' (§6 : fiches minimales)
  migration_status text,                           -- 'review' → écran de fusion des doublons (P5)
  source_key       text unique,                    -- idempotence des scripts de migration KV→tables (§6)
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  created_by       uuid references public.profiles (id),
  deleted_at       timestamptz
);
comment on table public.mitarbeiter is
  'Fiche Mitarbeiter (remplace app:stammdaten). SAKRA = funktionen @> ''{SAKRA}''.';

-- ---------------------------------------------------------------------------
-- 4) profiles — enrichissement v2 SANS casser l'existant (add column if not exists IF NOT
--    EXISTS uniquement, aucun DROP). La colonne historique mitarbeiter_id
--    (texte, id KV) reste intacte ; le lien propre v2 est mitarbeiter_uuid.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists rolle public.rolle;                    -- source du claim JWT user_role (hook P2)
alter table public.profiles
  add column if not exists mitarbeiter_uuid uuid references public.mitarbeiter (id);
alter table public.profiles
  add column if not exists name text;
alter table public.profiles
  add column if not exists avatar_path text;
alter table public.profiles
  add column if not exists einstellungen jsonb not null default '{}'::jsonb;  -- thème/langue/densité per-user (corrige app:ui global)

comment on column public.profiles.mitarbeiter_uuid is
  'FK propre v2 vers mitarbeiter(id). L''ancienne colonne mitarbeiter_id (texte, id KV) est conservée jusqu''à la coupure du domaine.';

-- ---------------------------------------------------------------------------
-- 5) baustellen + ansprechpartner (PLAN-V2.md §2.2).
-- ---------------------------------------------------------------------------
create table if not exists public.baustellen (
  id                   uuid primary key default gen_random_uuid(),
  name                 text not null,
  adresse              text,
  geo                  jsonb,                 -- géocodée une fois à la saisie (§8.10)
  kunde                text,
  auftrag_nr           text,
  status               public.baustelle_status not null default 'aktiv',
  stellungnahme_aktiv  boolean not null default false,  -- bandeau à la planification (§2.6)
  source_key           text unique,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  created_by           uuid references public.profiles (id),
  deleted_at           timestamptz
);

create table if not exists public.ansprechpartner (
  id           uuid primary key default gen_random_uuid(),
  baustelle_id uuid not null references public.baustellen (id) on delete cascade,
  name         text not null,
  tel          text,
  email        text,
  funktion     text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists ansprechpartner_baustelle_idx on public.ansprechpartner (baustelle_id);

-- ---------------------------------------------------------------------------
-- 6) schichten — version int : toute modification MATÉRIELLE (datum, uhrzeit,
--    baustelle) incrémente version par trigger et fait sauter les
--    Bestätigungen (PLAN-V2.md §2.2, trigger fichier 000004).
-- ---------------------------------------------------------------------------
create table if not exists public.schichten (
  id           uuid primary key default gen_random_uuid(),
  baustelle_id uuid not null references public.baustellen (id),
  datum        date not null,
  von          time,                          -- uhrzeit début (nullable : Schicht sans horaire saisi)
  bis          time,                          -- uhrzeit fin — bis <= von = passage minuit (+24 h)
  typ          text,                          -- libellé libre (Tagschicht/Nachtschicht…)
  status       public.schicht_status not null default 'geplant',
  kritisch     boolean not null default false,
  notiz        text,
  version      int not null default 1,
  source_key   text unique,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id)
);
create index if not exists schichten_baustelle_idx on public.schichten (baustelle_id);
create index if not exists schichten_datum_idx on public.schichten (datum);
comment on column public.schichten.version is
  'Incrémentée par trigger à chaque modification matérielle (datum/von/bis/baustelle_id) — invalide les Bestätigungen (règle verte).';

-- ---------------------------------------------------------------------------
-- 7) zuweisungen — affectation MA ↔ Schicht (PLAN-V2.md §2.2).
--    RÈGLE VERTE : verte ssi status='bestaetigt' ET bestaetigte_version =
--    schichten.version. Une colonne générée ne pouvant pas référencer une
--    autre table, la version courante du Schicht est dénormalisée dans
--    aktuelle_schicht_version (synchronisée par trigger, fichier 000004) ;
--    ist_gruen est alors une vraie colonne générée stockée.
-- ---------------------------------------------------------------------------
create table if not exists public.zuweisungen (
  id                       uuid primary key default gen_random_uuid(),
  schicht_id               uuid not null references public.schichten (id) on delete cascade,
  mitarbeiter_id           uuid not null references public.mitarbeiter (id),
  funktion                 text,
  status                   public.zuweisung_status not null default 'offen',
  bestaetigte_version      int,
  antwort_am               timestamptz,
  deadline_am              timestamptz,       -- posée à l'INSERT (app_config deadline_bestaetigung_h)
  quelle                   public.bestaetigung_quelle not null default 'app',
  whatsapp_validiert_von   uuid references public.profiles (id),  -- Einsatzleiter qui a validé le retour WhatsApp
  fahrzeug_id              uuid,              -- FK vers fahrzeuge ajoutée en P3 (table hors périmètre P1)
  mit_auto                 boolean not null default false,
  -- Dénormalisation interne (triggers uniquement — exemptée du contrôle de colonnes) :
  aktuelle_schicht_version int not null default 1,
  ist_gruen                boolean generated always as (
                             status = 'bestaetigt'
                             and bestaetigte_version is not null
                             and bestaetigte_version = aktuelle_schicht_version
                           ) stored,
  -- Mémoire de ce qui a été comptabilisé dans agg_ma_stunden (delta fiable
  -- même si le Schicht a changé de date entre-temps) :
  verbucht_tag             date,
  verbucht_min             int,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  created_by               uuid references public.profiles (id),
  unique (schicht_id, mitarbeiter_id)
);
create index if not exists zuweisungen_mitarbeiter_idx on public.zuweisungen (mitarbeiter_id);
create index if not exists zuweisungen_schicht_idx on public.zuweisungen (schicht_id);
comment on column public.zuweisungen.ist_gruen is
  'Règle verte (§2.2) : colonne générée — bestaetigt ET bestaetigte_version = version courante du Schicht. Rouge sinon : heures non comptées.';

-- ---------------------------------------------------------------------------
-- 8) presence — disponibilités (urlaub/krank/schulung/weg/sonstiges, §2.2).
-- ---------------------------------------------------------------------------
create table if not exists public.presence (
  id                uuid primary key default gen_random_uuid(),
  mitarbeiter_id    uuid not null references public.mitarbeiter (id),
  typ               public.presence_typ not null,
  von               date not null,
  bis               date not null,
  status            public.presence_status not null default 'beantragt',
  genehmigt_von     uuid references public.profiles (id),
  kommentar         text,
  datei_id          uuid,      -- FK vers dateien ajoutée quand la table arrive (P3) — AU/Krankmeldung
  bearbeitung_notiz text,      -- documentation du Bearbeiter à l'acceptation (§11)
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id),
  constraint presence_zeitraum check (bis >= von)
);
create index if not exists presence_ma_zeitraum_idx on public.presence (mitarbeiter_id, von, bis);

-- ---------------------------------------------------------------------------
-- 9) urlaub_konto — géré par la Verwaltung, affiché au MA (§2.2 / §23).
-- ---------------------------------------------------------------------------
create table if not exists public.urlaub_konto (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  jahr           int not null,
  anspruch       numeric not null default 0,
  uebertrag      numeric not null default 0,   -- report — déchéance au 31.03 (règle appliquée en P5)
  verbraucht     numeric not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (mitarbeiter_id, jahr)
);

-- ---------------------------------------------------------------------------
-- 10) planungs_faelle — conflits de planification documentés (§2.2, §5).
--     Visibles Einsatzleiter + Admin/GF/Teamleiter.
-- ---------------------------------------------------------------------------
create table if not exists public.planungs_faelle (
  id              uuid primary key default gen_random_uuid(),
  zuweisung_id    uuid references public.zuweisungen (id) on delete set null,
  presence_id     uuid references public.presence (id) on delete set null,
  beschreibung    text,
  status          public.planungs_fall_status not null default 'offen',
  entschieden_von uuid references public.profiles (id),
  entschieden_am  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 11) checkins — « je suis sur place » (§2.2). L'écart am vs schichten.von
--     alimentera le critère puenktlichkeit de la notation (P5).
-- ---------------------------------------------------------------------------
create table if not exists public.checkins (
  id           uuid primary key default gen_random_uuid(),
  zuweisung_id uuid not null unique references public.zuweisungen (id) on delete cascade,
  am           timestamptz not null default now(),
  quelle       public.checkin_quelle not null default 'app',
  created_by   uuid references public.profiles (id)
);

-- ---------------------------------------------------------------------------
-- 12) Matériel (§2.5) — l'Einsatzleiter planifie (mosaïque Einsatz-Tabelle),
--     la Materialwirtschaft gère statuts & localisation du matériel planifié.
-- ---------------------------------------------------------------------------
create table if not exists public.material_katalog (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique,
  einheit     text not null default 'Stück',
  min_bestand numeric not null default 0,     -- alimente le Radar (§22)
  aktiv       boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table if not exists public.material_bestand (
  id          uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.material_katalog (id) on delete cascade,
  standort    text not null default 'Lager',
  menge       numeric not null default 0,
  updated_at  timestamptz not null default now(),
  unique (material_id, standort)
);

create table if not exists public.material_bewegungen (
  id           uuid primary key default gen_random_uuid(),
  material_id  uuid not null references public.material_katalog (id),
  schicht_id   uuid references public.schichten (id) on delete set null,
  baustelle_id uuid references public.baustellen (id) on delete set null,
  richtung     public.material_richtung not null default 'hin',
  menge        numeric not null default 1,
  status       public.material_status not null default 'geplant',
  standort     text,
  notiz        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id)
);
create index if not exists material_bewegungen_material_idx on public.material_bewegungen (material_id);
create index if not exists material_bewegungen_schicht_idx on public.material_bewegungen (schicht_id);
create index if not exists material_bewegungen_baustelle_idx on public.material_bewegungen (baustelle_id);

-- ---------------------------------------------------------------------------
-- 13) agg_ma_stunden — agrégat par delta (§2.9) : UPSERT par trigger quand
--     une Zuweisung devient / cesse d'être verte. Jamais de refresh complet.
--     Aucun accès client direct (§3.4) : lecture via vues stats_* (phases
--     ultérieures) — RLS sans policy = deny (fichier 000005).
-- ---------------------------------------------------------------------------
create table if not exists public.agg_ma_stunden (
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  tag            date not null,
  netto_min      int not null default 0,
  bestaetigt     int not null default 0,      -- nombre de Zuweisungen vertes ce jour-là
  updated_at     timestamptz not null default now(),
  primary key (mitarbeiter_id, tag)
);

-- ---------------------------------------------------------------------------
-- 14) geo_cache — reprend les clés KV geo:* / route:* (§2.9). Réservé aux
--     Edge Functions (service_role) : RLS sans policy.
-- ---------------------------------------------------------------------------
create table if not exists public.geo_cache (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);

-- >>>>>>>>>>>>>>>>>>>> 20260717000003_event_log.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717000003_event_log.sql — P1 : event log partitionné + journalisation
-- =============================================================================
-- PLAN-V2.md §1.2 et §2.9 : l'event log est la colonne vertébrale. Toute
-- action métier produit un événement écrit DANS LA MÊME TRANSACTION (pattern
-- outbox : processed_at est posé plus tard par l'orchestration asynchrone).
--   - partitionné par mois (RANGE sur am) + fonction de création de partition,
--   - BRIN sur am (lecture chronologique bon marché),
--   - idempotenz_key unique (voir note event_idempotenz ci-dessous),
--   - log_event(...) appelé par les triggers métier,
--   - trigger d'audit générique attaché aux tables du socle.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Table principale, partitionnée par mois.
--    NOTE Postgres : une contrainte UNIQUE sur une table partitionnée doit
--    inclure la clé de partition — un UNIQUE(idempotenz_key, am) ne garantirait
--    rien. L'unicité GLOBALE de idempotenz_key est donc portée par la table
--    compagnon event_idempotenz (insert ON CONFLICT dans log_event, même
--    transaction → même garantie).
-- ---------------------------------------------------------------------------
create table if not exists public.event_log (
  id             bigint generated always as identity,
  am             timestamptz not null default now(),
  typ            text not null,               -- ex. 'schichten.update', 'schicht.version_erhoeht'
  tabelle        text,                        -- table métier concernée
  ref_id         uuid,                        -- id de la ligne concernée (null si pk non-uuid)
  akteur         uuid,                        -- auth.uid() de l'auteur (null = système/migration)
  rolle          text,                        -- claim user_role de l'auteur au moment de l'action
  payload        jsonb,                       -- contenu (insert/delete : la ligne ; update : {alt, neu})
  idempotenz_key text,                        -- unicité globale via event_idempotenz
  processed_at   timestamptz,                 -- outbox : posé par l'orchestration asynchrone (P2+)
  primary key (id, am)
) partition by range (am);

-- Lecture chronologique (Verlauf global) : BRIN sur am, propagé aux partitions.
create index if not exists event_log_am_brin on public.event_log using brin (am);
-- Recherche par ligne métier (« historique de ce Schicht »).
create index if not exists event_log_ref_idx on public.event_log (tabelle, ref_id);

comment on table public.event_log is
  'Journal d''événements (outbox). Écrit en même transaction que l''action métier. Lecture : administrator, geschaeftsfuehrung, teamleiter (§2.9).';

-- Table compagnon : unicité globale des clés d'idempotence (voir note ci-dessus).
create table if not exists public.event_idempotenz (
  idempotenz_key text primary key,
  am             timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 2) Création de partitions mensuelles : event_log_YYYY_MM = [1er du mois,
--    1er du mois suivant). Idempotente (IF NOT EXISTS). RLS activée sur chaque
--    partition (l'accès direct à une partition contournerait la RLS du parent).
-- ---------------------------------------------------------------------------
create or replace function public.event_log_partition_anlegen(p_monat date)
returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_start date := date_trunc('month', p_monat)::date;
  v_ende  date := (date_trunc('month', p_monat) + interval '1 month')::date;
  v_name  text := format('event_log_%s', to_char(v_start, 'YYYY_MM'));
begin
  execute format(
    'create table if not exists public.%I partition of public.event_log for values from (%L) to (%L)',
    v_name, v_start, v_ende
  );
  execute format('alter table public.%I enable row level security', v_name);
  -- Policy de lecture identique au parent (créée une seule fois par partition).
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = v_name and policyname = 'event_log_select'
  ) then
    execute format(
      'create policy event_log_select on public.%I for select to authenticated using ((select public.authorize(''verlauf.select'')))',
      v_name
    );
  end if;
end $$;

revoke execute on function public.event_log_partition_anlegen(date) from public;
grant execute on function public.event_log_partition_anlegen(date) to service_role;

-- Prépare le mois courant + n mois d'avance (appelée par pg_cron au staging).
create or replace function public.event_log_partitionen_vorbereiten(p_monate int default 3)
returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare i int;
begin
  for i in 0..p_monate loop
    perform public.event_log_partition_anlegen((date_trunc('month', now()) + make_interval(months => i))::date);
  end loop;
end $$;

revoke execute on function public.event_log_partitionen_vorbereiten(int) from public;
grant execute on function public.event_log_partitionen_vorbereiten(int) to service_role;

-- ---------------------------------------------------------------------------
-- 3) log_event — écrit un événement dans la même transaction que l'action.
--    Idempotence : si p_idempotenz_key existe déjà → aucun nouvel événement
--    (retourne null). SECURITY DEFINER : réservée aux triggers/RPC (l'EXECUTE
--    est retiré aux clients : un utilisateur ne forge pas d'événement).
-- ---------------------------------------------------------------------------
create or replace function public.log_event(
  p_typ            text,
  p_tabelle        text default null,
  p_ref_id         uuid default null,
  p_payload        jsonb default null,
  p_idempotenz_key text default null
) returns bigint
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id bigint;
begin
  if p_idempotenz_key is not null then
    insert into public.event_idempotenz (idempotenz_key)
    values (p_idempotenz_key)
    on conflict do nothing;
    if not found then
      return null;  -- déjà traité : at-least-once → exactly-once
    end if;
  end if;

  insert into public.event_log (typ, tabelle, ref_id, akteur, rolle, payload, idempotenz_key)
  values (p_typ, p_tabelle, p_ref_id, auth.uid(), public.jwt_rolle(), p_payload, p_idempotenz_key)
  returning id into v_id;

  return v_id;
end $$;

revoke execute on function public.log_event(text, text, uuid, jsonb, text) from public;
grant execute on function public.log_event(text, text, uuid, jsonb, text) to service_role;

-- ---------------------------------------------------------------------------
-- 4) Trigger d'audit générique : journalise INSERT/UPDATE/DELETE des tables
--    du socle. ref_id = colonne id si c'est un uuid (sinon null, la ligne
--    complète reste dans payload — cas app_config/role_permissions).
-- ---------------------------------------------------------------------------
create or replace function public.audit_zeile()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_zeile   jsonb;
  v_payload jsonb;
  v_ref     uuid;
begin
  if tg_op = 'DELETE' then
    v_zeile   := to_jsonb(old);
    v_payload := v_zeile;
  elsif tg_op = 'UPDATE' then
    v_zeile   := to_jsonb(new);
    v_payload := jsonb_build_object('alt', to_jsonb(old), 'neu', to_jsonb(new));
  else
    v_zeile   := to_jsonb(new);
    v_payload := v_zeile;
  end if;

  begin
    v_ref := (v_zeile ->> 'id')::uuid;
  exception when others then
    v_ref := null;  -- pk non-uuid (app_config, matrices de droits)
  end;

  perform public.log_event(
    tg_table_name || '.' || lower(tg_op),
    tg_table_name,
    v_ref,
    v_payload
  );

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end $$;

-- Attache l'audit aux tables du socle (« qui a fait quoi » — §11 du cahier).
-- Nommage trg_99_* : les triggers AFTER s'exécutent par ordre alphabétique,
-- l'audit passe en dernier (après les triggers métier du fichier 000004).
drop trigger if exists trg_99_audit on public.mitarbeiter;
create trigger trg_99_audit after insert or update or delete on public.mitarbeiter
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.baustellen;
create trigger trg_99_audit after insert or update or delete on public.baustellen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ansprechpartner;
create trigger trg_99_audit after insert or update or delete on public.ansprechpartner
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.schichten;
create trigger trg_99_audit after insert or update or delete on public.schichten
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.zuweisungen;
create trigger trg_99_audit after insert or update or delete on public.zuweisungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.presence;
create trigger trg_99_audit after insert or update or delete on public.presence
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.urlaub_konto;
create trigger trg_99_audit after insert or update or delete on public.urlaub_konto
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.planungs_faelle;
create trigger trg_99_audit after insert or update or delete on public.planungs_faelle
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.checkins;
create trigger trg_99_audit after insert or update or delete on public.checkins
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.material_katalog;
create trigger trg_99_audit after insert or update or delete on public.material_katalog
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.material_bestand;
create trigger trg_99_audit after insert or update or delete on public.material_bestand
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.material_bewegungen;
create trigger trg_99_audit after insert or update or delete on public.material_bewegungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.app_config;
create trigger trg_99_audit after insert or update or delete on public.app_config
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.role_permissions;
create trigger trg_99_audit after insert or update or delete on public.role_permissions
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.plan_spalten_rechte;
create trigger trg_99_audit after insert or update or delete on public.plan_spalten_rechte
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
-- 5) Partitions initiales : 12 mois à partir de juillet 2026 + partition
--    DEFAULT (aucun événement ne se perd si le cron de préparation échoue).
-- ---------------------------------------------------------------------------
select public.event_log_partition_anlegen(d::date)
from generate_series(date '2026-07-01', date '2027-06-01', interval '1 month') as d;

create table if not exists public.event_log_default partition of public.event_log default;
alter table public.event_log_default enable row level security;
drop policy if exists event_log_select on public.event_log_default;
create policy event_log_select on public.event_log_default
  for select to authenticated using ((select public.authorize('verlauf.select')));

-- ---------------------------------------------------------------------------
-- 6) pg_cron : préparation mensuelle des partitions — ACTIVÉ AU STAGING.
--    PGlite (CI locale) n'a ni pg_cron ni pg_net : bloc conditionnel.
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule(
      'event-log-partitionen',
      '0 3 1 * *',  -- le 1er de chaque mois à 03:00
      $job$ select public.event_log_partitionen_vorbereiten(3) $job$
    );
  else
    raise notice 'pg_cron absent — job "event-log-partitionen" à activer au staging/prod.';
  end if;
end $$;

-- >>>>>>>>>>>>>>>>>>>> 20260717000004_triggers_planung.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717000004_triggers_planung.sql — P1 : triggers & fonctions métier
-- =============================================================================
-- PLAN-V2.md §1.2 : les invariants sont appliqués par triggers SYNCHRONES O(1)
--   1. updated_at générique
--   2. version++ sur modification matérielle d'un Schicht (datum/uhrzeit/
--      baustelle) → invalide les Bestätigungen (règle verte)
--   3. synchronisation aktuelle_schicht_version sur les Zuweisungen
--   4. comptabilisation PAR DELTA d'agg_ma_stunden quand une Zuweisung
--      devient / cesse d'être verte
--   5. presence genehmigt × Zuweisung verte → pendeln + planungs_fall (§5)
--
-- Convention de nommage : trg_NN_… — les triggers d'un même événement
-- s'exécutent par ordre alphabétique : 00 contrôle de colonnes (fichier 000005),
-- 05 initialisation, 10 version, 20 verbuchung, 50/60 cascades AFTER,
-- 90 updated_at, 99 audit (fichier 000003).
--
-- GUC « josan.intern » : les écritures internes déclenchées par les triggers
-- (cascades) posent set_config('josan.intern','on',true) le temps de leur
-- statement pour être exemptées du contrôle colonne-par-colonne — la RLS
-- reste le premier verrou pour les écritures clients.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) updated_at générique.
-- ---------------------------------------------------------------------------
create or replace function public.setze_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists trg_90_updated_at on public.mitarbeiter;
create trigger trg_90_updated_at before update on public.mitarbeiter
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.baustellen;
create trigger trg_90_updated_at before update on public.baustellen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.ansprechpartner;
create trigger trg_90_updated_at before update on public.ansprechpartner
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.schichten;
create trigger trg_90_updated_at before update on public.schichten
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.zuweisungen;
create trigger trg_90_updated_at before update on public.zuweisungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.presence;
create trigger trg_90_updated_at before update on public.presence
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.urlaub_konto;
create trigger trg_90_updated_at before update on public.urlaub_konto
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.planungs_faelle;
create trigger trg_90_updated_at before update on public.planungs_faelle
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.material_katalog;
create trigger trg_90_updated_at before update on public.material_katalog
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.material_bestand;
create trigger trg_90_updated_at before update on public.material_bestand
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.material_bewegungen;
create trigger trg_90_updated_at before update on public.material_bewegungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.geo_cache;
create trigger trg_90_updated_at before update on public.geo_cache
  for each row execute function public.setze_updated_at();

-- app_config : horodatage + auteur automatiques.
create or replace function public.setze_config_meta()
returns trigger
language plpgsql
as $$
begin
  new.geaendert_am  := now();
  new.geaendert_von := coalesce(auth.uid(), new.geaendert_von);
  return new;
end $$;

drop trigger if exists trg_90_config_meta on public.app_config;
create trigger trg_90_config_meta before insert or update on public.app_config
  for each row execute function public.setze_config_meta();

-- ---------------------------------------------------------------------------
-- 2) netto_minuten(von, bis) — minutes nettes planifiées d'un Schicht.
--    Reproduit src/lib/lohn.js netMinutes : brut = bis - von (+24 h si
--    passage minuit), moins la Pausenregel configurable (app_config
--    'pausenregeln' : [{ab_h, pause_min}], palier le plus élevé atteint).
--    Repli = valeurs legacy : ab 5 h → 30, ab 9 h → 45, ab 10 h → 60.
-- ---------------------------------------------------------------------------
create or replace function public.netto_minuten(p_von time, p_bis time)
returns int
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
declare
  v_brutto int;
  v_pause  int := 0;
  v_regeln jsonb;
  r jsonb;
begin
  if p_von is null or p_bis is null then
    return 0;
  end if;

  v_brutto := (extract(hour from p_bis) * 60 + extract(minute from p_bis))::int
            - (extract(hour from p_von) * 60 + extract(minute from p_von))::int;
  if v_brutto <= 0 then
    v_brutto := v_brutto + 1440;  -- passage minuit
  end if;

  select value into v_regeln from public.app_config where key = 'pausenregeln';
  if v_regeln is null or jsonb_typeof(v_regeln) <> 'array' then
    v_regeln := '[{"ab_h":5,"pause_min":30},{"ab_h":9,"pause_min":45},{"ab_h":10,"pause_min":60}]'::jsonb;
  end if;

  for r in select * from jsonb_array_elements(v_regeln) loop
    if v_brutto >= coalesce((r ->> 'ab_h')::numeric, 0) * 60 then
      v_pause := greatest(v_pause, coalesce((r ->> 'pause_min')::int, 0));
    end if;
  end loop;

  return greatest(0, v_brutto - v_pause);
end $$;

grant execute on function public.netto_minuten(time, time) to authenticated, service_role;

-- Un Schicht « compte » (heures comptabilisées) tant qu'il n'est ni storniert
-- ni Ausfall — aligné sur statusWirkung() de src/lib/lohn.js. Les heures d'un
-- ausfall_bezahlt seront réintroduites côté Lohn par la règle §2.7 (P7, table
-- arbeitszeiten) : elles n'appartiennent pas à agg_ma_stunden (heures vertes).
create or replace function public.schicht_zaehlt(p_status public.schicht_status)
returns boolean
language sql immutable
as $$
  select p_status in ('geplant', 'bestaetigt', 'abgeschlossen')
$$;

grant execute on function public.schicht_zaehlt(public.schicht_status) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) agg_ma_stunden — UPSERT par delta, jamais de refresh complet (§2.9).
-- ---------------------------------------------------------------------------
create or replace function public.agg_ma_stunden_delta(
  p_mitarbeiter uuid,
  p_tag         date,
  p_delta_min   int,
  p_delta_cnt   int
) returns void
language sql
security definer set search_path = public, pg_temp
as $$
  insert into public.agg_ma_stunden as a (mitarbeiter_id, tag, netto_min, bestaetigt)
  values (p_mitarbeiter, p_tag, p_delta_min, p_delta_cnt)
  on conflict (mitarbeiter_id, tag) do update
    set netto_min  = a.netto_min  + excluded.netto_min,
        bestaetigt = a.bestaetigt + excluded.bestaetigt,
        updated_at = now();
$$;

revoke execute on function public.agg_ma_stunden_delta(uuid, date, int, int) from public;
grant execute on function public.agg_ma_stunden_delta(uuid, date, int, int) to service_role;

-- ---------------------------------------------------------------------------
-- 4) schichten : version++ sur modification MATÉRIELLE (datum, uhrzeit,
--    baustelle) — PLAN-V2.md §2.2. BEFORE UPDATE, O(1).
-- ---------------------------------------------------------------------------
create or replace function public.schicht_version_erhoehen()
returns trigger
language plpgsql
as $$
begin
  if (new.datum, new.von, new.bis, new.baustelle_id)
     is distinct from
     (old.datum, old.von, old.bis, old.baustelle_id) then
    new.version := old.version + 1;
  end if;
  return new;
end $$;

drop trigger if exists trg_10_version on public.schichten;
create trigger trg_10_version before update on public.schichten
  for each row execute function public.schicht_version_erhoehen();

-- AFTER UPDATE : propage la version courante (et les changements de statut
-- qui font entrer/sortir le Schicht du décompte) vers les Zuweisungen.
-- Le simple UPDATE de aktuelle_schicht_version force la réévaluation de la
-- règle verte (colonne générée ist_gruen) et du delta d'agrégat (trg_20).
create or replace function public.schicht_version_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.version is distinct from old.version
     or public.schicht_zaehlt(new.status) is distinct from public.schicht_zaehlt(old.status) then

    perform set_config('josan.intern', 'on', true);
    update public.zuweisungen
      set aktuelle_schicht_version = new.version
      where schicht_id = new.id;
    perform set_config('josan.intern', '', true);

    if new.version is distinct from old.version then
      -- Événement dédié : base des notifications « Schicht modifié » (P2).
      perform public.log_event(
        'schicht.version_erhoeht', 'schichten', new.id,
        jsonb_build_object('version', new.version, 'datum', new.datum,
                           'von', new.von, 'bis', new.bis, 'baustelle_id', new.baustelle_id)
      );
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_50_version_sync on public.schichten;
create trigger trg_50_version_sync after update on public.schichten
  for each row execute function public.schicht_version_sync();

-- ---------------------------------------------------------------------------
-- 5) zuweisungen : initialisation (version courante du Schicht, deadline de
--    Bestätigung depuis app_config) — BEFORE INSERT/UPDATE, avant trg_20.
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_stunden numeric;
begin
  if tg_op = 'INSERT' then
    -- La comptabilisation appartient exclusivement à trg_20.
    new.verbucht_tag := null;
    new.verbucht_min := null;

    select version into new.aktuelle_schicht_version
      from public.schichten where id = new.schicht_id;

    if new.deadline_am is null then
      select (value #>> '{}')::numeric into v_stunden
        from public.app_config where key = 'deadline_bestaetigung_h';
      new.deadline_am := now() + make_interval(hours => coalesce(v_stunden, 24)::int);
    end if;

  elsif new.schicht_id is distinct from old.schicht_id then
    -- Déplacement vers un autre Schicht (Tausch, P5) : resynchroniser.
    select version into new.aktuelle_schicht_version
      from public.schichten where id = new.schicht_id;
  end if;

  return new;
end $$;

drop trigger if exists trg_05_basis on public.zuweisungen;
create trigger trg_05_basis before insert or update on public.zuweisungen
  for each row execute function public.zuweisung_basis();

-- ---------------------------------------------------------------------------
-- 6) zuweisungen : comptabilisation par delta dans agg_ma_stunden.
--    Une Zuweisung est comptée ssi elle est VERTE (règle §2.2) et que son
--    Schicht compte (ni storniert ni Ausfall). verbucht_tag/verbucht_min
--    mémorisent ce qui a été compté : le retrait utilise toujours ces valeurs
--    (fiable même si le Schicht a changé de date entre-temps).
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_verbuchung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_gruen boolean;
  s record;
begin
  -- DELETE : retirer ce qui avait été compté, rien d'autre.
  if tg_op = 'DELETE' then
    if old.verbucht_tag is not null then
      perform public.agg_ma_stunden_delta(old.mitarbeiter_id, old.verbucht_tag, -old.verbucht_min, -1);
    end if;
    return old;
  end if;

  -- INSERT / UPDATE : recalculer la « valeur comptable » de la ligne.
  select datum, von, bis, status into s
    from public.schichten where id = new.schicht_id;
  -- Même formule que la colonne générée ist_gruen (pas encore calculée en
  -- BEFORE trigger) + condition « le Schicht compte ».
  v_gruen := new.status = 'bestaetigt'
         and new.bestaetigte_version is not null
         and new.bestaetigte_version = new.aktuelle_schicht_version
         and public.schicht_zaehlt(s.status);

  -- a) Retirer l'ancienne comptabilisation si la Zuweisung cesse d'être verte,
  --    change de Mitarbeiter OU de Schicht (Tausch §2.2 : le jour et les
  --    minutes comptabilisés doivent toujours être ceux du Schicht COURANT —
  --    sans cette condition, une Zuweisung restée verte après déplacement
  --    garderait ses heures sur l'ancienne date).
  if tg_op = 'UPDATE' and old.verbucht_tag is not null
     and (not v_gruen
          or new.mitarbeiter_id is distinct from old.mitarbeiter_id
          or new.schicht_id is distinct from old.schicht_id) then
    perform public.agg_ma_stunden_delta(old.mitarbeiter_id, old.verbucht_tag, -old.verbucht_min, -1);
    new.verbucht_tag := null;
    new.verbucht_min := null;
  end if;

  -- b) Comptabiliser la Zuweisung qui devient verte.
  if v_gruen and new.verbucht_tag is null then
    new.verbucht_tag := s.datum;
    new.verbucht_min := public.netto_minuten(s.von, s.bis);
    perform public.agg_ma_stunden_delta(new.mitarbeiter_id, new.verbucht_tag, new.verbucht_min, 1);
  end if;

  return new;
end $$;

drop trigger if exists trg_20_verbuchung on public.zuweisungen;
create trigger trg_20_verbuchung before insert or update or delete on public.zuweisungen
  for each row execute function public.zuweisung_verbuchung();

-- ---------------------------------------------------------------------------
-- 7) presence genehmigt × Zuweisung verte → statut pendeln + planungs_fall
--    (PLAN-V2.md §5, corrige le manque « Urlaub après Bestätigung »).
--    Les notifications Einsatzplaner/-leiter arrivent avec la table
--    notifications en P2 — l'événement est déjà journalisé ici.
-- ---------------------------------------------------------------------------
create or replace function public.presence_genehmigt_pruefen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
  v_fall uuid;
begin
  -- Ne réagit qu'au PASSAGE à genehmigt (OLD n'est pas référencé sur INSERT :
  -- record non assigné dans un trigger INSERT).
  if new.status <> 'genehmigt' then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'genehmigt' then
    return new;
  end if;

  for z in
    select zw.id as zuweisung_id, s.datum, s.id as schicht_id
    from public.zuweisungen zw
    join public.schichten s on s.id = zw.schicht_id
    where zw.mitarbeiter_id = new.mitarbeiter_id
      and s.datum between new.von and new.bis
      and zw.ist_gruen
  loop
    perform set_config('josan.intern', 'on', true);
    update public.zuweisungen
      set status = 'pendeln'
      where id = z.zuweisung_id;
    perform set_config('josan.intern', '', true);

    insert into public.planungs_faelle (zuweisung_id, presence_id, beschreibung, status)
    values (
      z.zuweisung_id,
      new.id,
      format('Genehmigte Abwesenheit (%s) überschneidet bestätigte Schicht am %s.',
             new.typ, to_char(z.datum, 'DD.MM.YYYY')),
      'offen'
    )
    returning id into v_fall;

    perform public.log_event(
      'planungs_fall.angelegt', 'planungs_faelle', v_fall,
      jsonb_build_object('zuweisung_id', z.zuweisung_id, 'presence_id', new.id,
                         'schicht_id', z.schicht_id, 'datum', z.datum, 'typ', new.typ)
    );
  end loop;
  return new;
end $$;

drop trigger if exists trg_60_presence_konflikt on public.presence;
create trigger trg_60_presence_konflikt after insert or update on public.presence
  for each row execute function public.presence_genehmigt_pruefen();

-- ---------------------------------------------------------------------------
-- 8) checkins : les valeurs d'un check-in CLIENT sont posées par le serveur
--    (am = now(), quelle = 'app', created_by = auth.uid()) — un Mitarbeiter ne
--    peut pas antidater son « je suis sur place » (l'écart am vs schichten.von
--    alimente le critère puenktlichkeit de la notation, §2.6). Les écritures
--    serveur (service_role / migration, jwt_rolle() null) gardent leurs
--    valeurs : rejeu d'historique possible.
-- ---------------------------------------------------------------------------
create or replace function public.checkin_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.am := now();
    new.quelle := 'app';
    new.created_by := auth.uid();
  end if;
  return new;
end $$;

drop trigger if exists trg_05_basis on public.checkins;
create trigger trg_05_basis before insert on public.checkins
  for each row execute function public.checkin_basis();

-- >>>>>>>>>>>>>>>>>>>> 20260717000005_rls.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717000005_rls.sql — P1 : Row Level Security + contrôle par colonne
-- =============================================================================
-- PLAN-V2.md §3 : RLS ON partout, DENY BY DEFAULT (une table sans policy est
-- inaccessible aux clients). Le rôle vit dans le claim JWT user_role ; toutes
-- les policies appellent authorize() en sous-select « (select authorize(...)) »
-- (cache initPlan : une évaluation par requête). Les droits d'écriture fins du
-- planning sont contrôlés colonne par colonne via plan_spalten_rechte
-- (trigger trg_00_spalten_check).
--
-- Rappels :
--  - service_role (Edge Functions) contourne la RLS (bypassrls) ;
--  - les fonctions SECURITY DEFINER des triggers ne sont pas bloquées par la
--    RLS (elles s'exécutent comme leur propriétaire) ;
--  - la table profiles existante et ses policies de prod ne sont PAS touchées.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Helpers de lignes « propres » (Mitarbeiter connecté).
--    SECURITY DEFINER : évite la récursion de policies (une policy qui
--    interroge sa propre table repasserait par elle-même).
-- ---------------------------------------------------------------------------

-- Le mitarbeiter.id lié au compte connecté (profiles.mitarbeiter_uuid).
create or replace function public.eigene_mitarbeiter_id()
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.mitarbeiter_uuid from public.profiles p where p.id = auth.uid()
$$;

-- Le MA connecté est-il planifié sur ce Schicht ? (fiche équipe, chat §4.2)
create or replace function public.ist_im_gleichen_schicht(p_schicht uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.zuweisungen z
    where z.schicht_id = p_schicht
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

-- Le MA connecté a-t-il une Zuweisung sur cette Baustelle ?
create or replace function public.hat_zuweisung_auf_baustelle(p_baustelle uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.zuweisungen z
    join public.schichten s on s.id = z.schicht_id
    where s.baustelle_id = p_baustelle
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

-- Ce Mitarbeiter est-il un collègue d'un de mes Schichten ? (contacts équipe)
create or replace function public.ist_kollege(p_mitarbeiter uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.zuweisungen z1
    join public.zuweisungen z2 on z2.schicht_id = z1.schicht_id
    where z1.mitarbeiter_id = public.eigene_mitarbeiter_id()
      and z2.mitarbeiter_id = p_mitarbeiter
  )
$$;

-- Cette Zuweisung appartient-elle au MA connecté ? (check-in)
create or replace function public.ist_eigene_zuweisung(p_zuweisung uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.zuweisungen z
    where z.id = p_zuweisung
      and z.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

grant execute on function public.eigene_mitarbeiter_id() to authenticated, service_role;
grant execute on function public.ist_im_gleichen_schicht(uuid) to authenticated, service_role;
grant execute on function public.hat_zuweisung_auf_baustelle(uuid) to authenticated, service_role;
grant execute on function public.ist_kollege(uuid) to authenticated, service_role;
grant execute on function public.ist_eigene_zuweisung(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) Contrôle colonne par colonne (PLAN-V2.md §3.2.3) : trigger BEFORE UPDATE
--    comparant OLD IS DISTINCT FROM NEW champ par champ à plan_spalten_rechte.
--    - jwt_rolle() null (service_role, RPC security definer, migrations) → passe :
--      la RLS a déjà filtré qui peut UPDATE ; le contrôle par colonne ne
--      concerne que les rôles applicatifs.
--    - GUC josan.intern = 'on' (cascades internes des triggers) → passe.
--    - Colonnes techniques (version, aktuelle_schicht_version, verbucht_*,
--      created_*, updated_at) : gérées par triggers, exemptées.
-- ---------------------------------------------------------------------------
create or replace function public.spalte_erlaubt(p_rolle text, p_spalte text)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.plan_spalten_rechte r
    where r.rolle::text = p_rolle
      and r.spalte = p_spalte
      and r.darf_schreiben
  )
$$;

grant execute on function public.spalte_erlaubt(text, text) to authenticated, service_role;

-- Lève une exception si la colonne a changé sans droit d'écriture.
create or replace function public.spalte_pruefen(p_rolle text, p_spalte text, p_geaendert boolean)
returns void
language plpgsql stable
security definer set search_path = public, pg_temp
as $$
begin
  if p_geaendert and not public.spalte_erlaubt(p_rolle, p_spalte) then
    raise exception 'Rolle »%« darf die Plan-Spalte »%« nicht ändern (plan_spalten_rechte)', p_rolle, p_spalte
      using errcode = '42501';
  end if;
end $$;

grant execute on function public.spalte_pruefen(text, text, boolean) to authenticated, service_role;

create or replace function public.pruefe_spalten_rechte()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_rolle text := public.jwt_rolle();
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if v_rolle is null then
    return new;
  end if;

  -- Colonnes TECHNIQUES : réservées aux triggers et au serveur (service_role /
  -- scripts de migration, jwt_rolle() null). AUCUN rôle applicatif ne les
  -- modifie directement — sinon un client pourrait forger la version d'un
  -- Schicht (règle verte) ou corrompre la mémoire d'agrégat verbucht_*
  -- (le retrait au prochain delta utiliserait des valeurs falsifiées).
  if tg_table_name = 'schichten' then
    if new.version       is distinct from old.version
       or new.source_key is distinct from old.source_key
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »schichten« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'zuweisungen' then
    if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
       or new.verbucht_tag is distinct from old.verbucht_tag
       or new.verbucht_min is distinct from old.verbucht_min
       or new.created_by   is distinct from old.created_by
       or new.created_at   is distinct from old.created_at then
      raise exception 'Technische Spalten von »zuweisungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'material_bewegungen' then
    if new.created_by    is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »material_bewegungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  end if;

  if tg_table_name = 'schichten' then
    perform public.spalte_pruefen(v_rolle, 'datum',     new.datum        is distinct from old.datum);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.von          is distinct from old.von);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.bis          is distinct from old.bis);
    perform public.spalte_pruefen(v_rolle, 'baustelle', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'typ',       new.typ          is distinct from old.typ);
    perform public.spalte_pruefen(v_rolle, 'status',    new.status       is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'kritisch',  new.kritisch     is distinct from old.kritisch);
    perform public.spalte_pruefen(v_rolle, 'notiz',     new.notiz        is distinct from old.notiz);

  elsif tg_table_name = 'zuweisungen' then
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.schicht_id     is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.mitarbeiter_id is distinct from old.mitarbeiter_id);
    perform public.spalte_pruefen(v_rolle, 'funktion',    new.funktion       is distinct from old.funktion);
    perform public.spalte_pruefen(v_rolle, 'status',      new.status                 is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'status',      new.bestaetigte_version    is distinct from old.bestaetigte_version);
    perform public.spalte_pruefen(v_rolle, 'status',      new.antwort_am             is distinct from old.antwort_am);
    -- Métadonnées de Bestätigung : réservées aux profils Dispo — le MA (famille
    -- « status » seulement) ne repousse pas sa deadline et ne se « valide »
    -- pas lui-même un retour WhatsApp.
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.deadline_am            is distinct from old.deadline_am);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.quelle                 is distinct from old.quelle);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.whatsapp_validiert_von is distinct from old.whatsapp_validiert_von);
    perform public.spalte_pruefen(v_rolle, 'mit_auto',    new.mit_auto    is distinct from old.mit_auto);
    perform public.spalte_pruefen(v_rolle, 'fahrzeug_id', new.fahrzeug_id is distinct from old.fahrzeug_id);

  elsif tg_table_name = 'material_bewegungen' then
    perform public.spalte_pruefen(v_rolle, 'material', new.material_id  is distinct from old.material_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.menge        is distinct from old.menge);
    perform public.spalte_pruefen(v_rolle, 'material', new.richtung     is distinct from old.richtung);
    perform public.spalte_pruefen(v_rolle, 'material', new.schicht_id   is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.notiz        is distinct from old.notiz);
    perform public.spalte_pruefen(v_rolle, 'material_status',   new.status   is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'material_standort', new.standort is distinct from old.standort);
  end if;

  return new;
end $$;

drop trigger if exists trg_00_spalten_check on public.schichten;
create trigger trg_00_spalten_check before update on public.schichten
  for each row execute function public.pruefe_spalten_rechte();
drop trigger if exists trg_00_spalten_check on public.zuweisungen;
create trigger trg_00_spalten_check before update on public.zuweisungen
  for each row execute function public.pruefe_spalten_rechte();
drop trigger if exists trg_00_spalten_check on public.material_bewegungen;
create trigger trg_00_spalten_check before update on public.material_bewegungen
  for each row execute function public.pruefe_spalten_rechte();

-- ---------------------------------------------------------------------------
-- 3) Activation de la RLS — deny by default sur TOUTES les tables v2.
--    (event_log parent + partitions : déjà activée au fichier 000003.)
-- ---------------------------------------------------------------------------
alter table public.app_config          enable row level security;
alter table public.role_permissions    enable row level security;
alter table public.plan_spalten_rechte enable row level security;
alter table public.mitarbeiter         enable row level security;
alter table public.baustellen          enable row level security;
alter table public.ansprechpartner     enable row level security;
alter table public.schichten           enable row level security;
alter table public.zuweisungen         enable row level security;
alter table public.presence            enable row level security;
alter table public.urlaub_konto        enable row level security;
alter table public.planungs_faelle     enable row level security;
alter table public.checkins            enable row level security;
alter table public.material_katalog    enable row level security;
alter table public.material_bestand    enable row level security;
alter table public.material_bewegungen enable row level security;
alter table public.agg_ma_stunden      enable row level security;
alter table public.geo_cache           enable row level security;
alter table public.event_log           enable row level security;
alter table public.event_idempotenz    enable row level security;

-- ---------------------------------------------------------------------------
-- 4) Policies. Modèle : lecture large par permission, écriture ciblée.
-- ---------------------------------------------------------------------------

-- app_config : lisible par tout compte connecté (l'app en a besoin au
-- démarrage : deadline, Pausenregeln, consommation Bus…) ; écriture Admin/GF.
drop policy if exists app_config_select on public.app_config;
create policy app_config_select on public.app_config
  for select to authenticated using (true);
drop policy if exists app_config_schreiben on public.app_config;
create policy app_config_schreiben on public.app_config
  for all to authenticated
  using ((select public.authorize('config.write')))
  with check ((select public.authorize('config.write')));

-- Matrices de droits : lisibles par tous (le client affiche ses capacités),
-- modifiables par Admin/GF/Teamleiter (§3.2.3) — modifs journalisées (audit).
drop policy if exists role_permissions_select on public.role_permissions;
create policy role_permissions_select on public.role_permissions
  for select to authenticated using (true);
drop policy if exists role_permissions_schreiben on public.role_permissions;
create policy role_permissions_schreiben on public.role_permissions
  for all to authenticated
  using ((select public.authorize('rechte.write')))
  with check ((select public.authorize('rechte.write')));

drop policy if exists plan_spalten_rechte_select on public.plan_spalten_rechte;
create policy plan_spalten_rechte_select on public.plan_spalten_rechte
  for select to authenticated using (true);
drop policy if exists plan_spalten_rechte_schreiben on public.plan_spalten_rechte;
create policy plan_spalten_rechte_schreiben on public.plan_spalten_rechte
  for all to authenticated
  using ((select public.authorize('rechte.write')))
  with check ((select public.authorize('rechte.write')));

-- mitarbeiter : profils Dispo (mitarbeiter.select) + sa propre fiche.
-- Les COLLÈGUES d'un Schicht passent par la vue team_kontakte (ci-dessous) :
-- la ligne complète expose start_adresse/geo/zuverlaessigkeit/migration_status,
-- interdits au MA par §3.3 (notes invisibles au MA) et inutiles à la fiche
-- équipe. NOTE §3.3 : la restriction de zuverlaessigkeit aux seuls profils
-- Dispo/direction (colonne par colonne) se fera par les vues stats/mitarbeiter
-- de P5 — la colonne reste vide (null) jusqu'à P5.
drop policy if exists mitarbeiter_select on public.mitarbeiter;
create policy mitarbeiter_select on public.mitarbeiter
  for select to authenticated
  using (
    (select public.authorize('mitarbeiter.select'))
    or id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists mitarbeiter_schreiben on public.mitarbeiter;
create policy mitarbeiter_schreiben on public.mitarbeiter
  for all to authenticated
  using ((select public.authorize('mitarbeiter.write')))
  with check ((select public.authorize('mitarbeiter.write')));
-- Fiches minimales à la volée (double-écriture du repository planung, §6) :
-- les rôles qui construisent le planning créent des fiches quelle='migration'
-- marquées 'review' (écran de fusion des doublons en P5) — rien d'autre.
drop policy if exists mitarbeiter_migration_insert on public.mitarbeiter;
create policy mitarbeiter_migration_insert on public.mitarbeiter
  for insert to authenticated
  with check (
    (select public.authorize('plan.anlegen'))
    and quelle = 'migration'
    and migration_status = 'review'
  );

-- team_kontakte : la fiche ÉQUIPE du Mitarbeiter (§4.2 ContactActions) —
-- uniquement les colonnes de contact, pour soi-même + les collègues de ses
-- Schichten (les profils Dispo y voient tout le monde). Vue « definer »
-- (owner = postgres, la RLS de mitarbeiter ne s'applique pas au propriétaire) :
-- le filtre WHERE est la sécurité, security_barrier empêche les fuites par
-- pushdown de fonctions.
create or replace view public.team_kontakte
with (security_barrier = true) as
select m.id, m.name, m.tel, m.email, m.funktionen, m.aktiv
from public.mitarbeiter m
where m.deleted_at is null
  and (
    m.id = public.eigene_mitarbeiter_id()
    or public.ist_kollege(m.id)
    or public.authorize('mitarbeiter.select')
  );
grant select on public.team_kontakte to authenticated;

-- baustellen / ansprechpartner : lecture Dispo (plan.select) + MA planifié dessus.
drop policy if exists baustellen_select on public.baustellen;
create policy baustellen_select on public.baustellen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(id)
  );
drop policy if exists baustellen_schreiben on public.baustellen;
create policy baustellen_schreiben on public.baustellen
  for all to authenticated
  using ((select public.authorize('baustellen.write')))
  with check ((select public.authorize('baustellen.write')));

drop policy if exists ansprechpartner_select on public.ansprechpartner;
create policy ansprechpartner_select on public.ansprechpartner
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.hat_zuweisung_auf_baustelle(baustelle_id)
  );
drop policy if exists ansprechpartner_schreiben on public.ansprechpartner;
create policy ansprechpartner_schreiben on public.ansprechpartner
  for all to authenticated
  using ((select public.authorize('baustellen.write')))
  with check ((select public.authorize('baustellen.write')));

-- schichten : lecture Dispo + MA planifié dessus ; création/suppression
-- plan.anlegen ; modification plan.write (raffinée par trg_00_spalten_check).
drop policy if exists schichten_select on public.schichten;
create policy schichten_select on public.schichten
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_im_gleichen_schicht(id)
  );
drop policy if exists schichten_insert on public.schichten;
create policy schichten_insert on public.schichten
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists schichten_update on public.schichten;
create policy schichten_update on public.schichten
  for update to authenticated
  using ((select public.authorize('plan.write')))
  with check ((select public.authorize('plan.write')));
drop policy if exists schichten_delete on public.schichten;
create policy schichten_delete on public.schichten
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- zuweisungen : lecture Dispo + les siennes + celles de ses Schichten (équipe).
-- Écriture : plan.write, OU le MA sur SA propre ligne (le trigger de colonnes
-- le limite à la famille « status » : bestätigen / ablehnen — P2 ajoutera les
-- RPC woche_bestaetigen / schicht_ablehnen par-dessus).
drop policy if exists zuweisungen_select on public.zuweisungen;
create policy zuweisungen_select on public.zuweisungen
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    or public.ist_im_gleichen_schicht(schicht_id)
  );
drop policy if exists zuweisungen_insert on public.zuweisungen;
create policy zuweisungen_insert on public.zuweisungen
  for insert to authenticated
  with check ((select public.authorize('plan.anlegen')));
drop policy if exists zuweisungen_update on public.zuweisungen;
create policy zuweisungen_update on public.zuweisungen
  for update to authenticated
  using (
    (select public.authorize('plan.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  )
  with check (
    (select public.authorize('plan.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists zuweisungen_delete on public.zuweisungen;
create policy zuweisungen_delete on public.zuweisungen
  for delete to authenticated
  using ((select public.authorize('plan.anlegen')));

-- presence : le MA voit et crée les siennes (statut beantragt), et ne modifie/
-- supprime que tant que c'est beantragt ; la Verwaltung & co gèrent tout.
drop policy if exists presence_select on public.presence;
create policy presence_select on public.presence
  for select to authenticated
  using (
    (select public.authorize('presence.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists presence_insert on public.presence;
create policy presence_insert on public.presence
  for insert to authenticated
  with check (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
drop policy if exists presence_update on public.presence;
create policy presence_update on public.presence
  for update to authenticated
  using (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  )
  with check (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
drop policy if exists presence_delete on public.presence;
create policy presence_delete on public.presence
  for delete to authenticated
  using (
    (select public.authorize('presence.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );

-- urlaub_konto : géré par la Verwaltung, affiché au MA (§23).
drop policy if exists urlaub_konto_select on public.urlaub_konto;
create policy urlaub_konto_select on public.urlaub_konto
  for select to authenticated
  using (
    (select public.authorize('urlaub.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists urlaub_konto_schreiben on public.urlaub_konto;
create policy urlaub_konto_schreiben on public.urlaub_konto
  for all to authenticated
  using ((select public.authorize('urlaub.write')))
  with check ((select public.authorize('urlaub.write')));

-- planungs_faelle : visibles Einsatzleiter + Admin/GF/Teamleiter (§2.2).
drop policy if exists planungs_faelle_select on public.planungs_faelle;
create policy planungs_faelle_select on public.planungs_faelle
  for select to authenticated
  using ((select public.authorize('planungsfaelle.select')));
drop policy if exists planungs_faelle_schreiben on public.planungs_faelle;
create policy planungs_faelle_schreiben on public.planungs_faelle
  for all to authenticated
  using ((select public.authorize('planungsfaelle.schreiben')))
  with check ((select public.authorize('planungsfaelle.schreiben')));

-- checkins : le MA pointe sur SA Zuweisung ; lecture Dispo + soi-même.
drop policy if exists checkins_select on public.checkins;
create policy checkins_select on public.checkins
  for select to authenticated
  using (
    (select public.authorize('plan.select'))
    or public.ist_eigene_zuweisung(zuweisung_id)
  );
drop policy if exists checkins_insert on public.checkins;
create policy checkins_insert on public.checkins
  for insert to authenticated
  with check (public.ist_eigene_zuweisung(zuweisung_id));

-- Matériel : lecture Dispo (aucun montant dans ces tables — §3.4 stats_basis).
-- katalog/bestand : Materialwirtschaft ; bewegungen : l'Einsatzleiter planifie
-- (material.planen), la Materialwirtschaft met à jour statuts/localisation
-- (material.status — colonnes verrouillées par trg_00_spalten_check).
drop policy if exists material_katalog_select on public.material_katalog;
create policy material_katalog_select on public.material_katalog
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_katalog_schreiben on public.material_katalog;
create policy material_katalog_schreiben on public.material_katalog
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));
-- Les planificateurs (material.planen) créent des entrées de catalogue à la
-- volée quand un nom de matériel du plan v1 n'existe pas encore (double-
-- écriture §6) ; la gestion du catalogue (min_bestand, einheit, désactivation)
-- reste à la Materialwirtschaft.
drop policy if exists material_katalog_planen_insert on public.material_katalog;
create policy material_katalog_planen_insert on public.material_katalog
  for insert to authenticated
  with check ((select public.authorize('material.planen')));

drop policy if exists material_bestand_select on public.material_bestand;
create policy material_bestand_select on public.material_bestand
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_bestand_schreiben on public.material_bestand;
create policy material_bestand_schreiben on public.material_bestand
  for all to authenticated
  using ((select public.authorize('material.katalog.write')))
  with check ((select public.authorize('material.katalog.write')));

drop policy if exists material_bewegungen_select on public.material_bewegungen;
create policy material_bewegungen_select on public.material_bewegungen
  for select to authenticated using ((select public.authorize('material.select')));
drop policy if exists material_bewegungen_insert on public.material_bewegungen;
create policy material_bewegungen_insert on public.material_bewegungen
  for insert to authenticated
  with check ((select public.authorize('material.planen')));
drop policy if exists material_bewegungen_update on public.material_bewegungen;
create policy material_bewegungen_update on public.material_bewegungen
  for update to authenticated
  using (
    (select public.authorize('material.planen'))
    or (select public.authorize('material.status'))
  )
  with check (
    (select public.authorize('material.planen'))
    or (select public.authorize('material.status'))
  );
drop policy if exists material_bewegungen_delete on public.material_bewegungen;
create policy material_bewegungen_delete on public.material_bewegungen
  for delete to authenticated
  using ((select public.authorize('material.planen')));

-- event_log (parent) : lecture Verlauf global (Admin/GF/Teamleiter, §2.9).
-- Écriture : uniquement via log_event (security definer) — aucune policy.
drop policy if exists event_log_select on public.event_log;
create policy event_log_select on public.event_log
  for select to authenticated
  using ((select public.authorize('verlauf.select')));

-- agg_ma_stunden : AUCUNE policy — §3.4 : aucun client ne lit les tables agg_*
-- directement (accès via les vues stats_basis/kosten/voll, phases suivantes).
-- geo_cache / event_idempotenz : AUCUNE policy — réservées au serveur.

-- ---------------------------------------------------------------------------
-- 5) GRANTs — comme sur Supabase, les privilèges SQL restent larges pour
--    authenticated : c'est la RLS (deny by default) qui fait autorité.
--    anon : aucun accès aux tables v2.
-- ---------------------------------------------------------------------------
grant usage on schema public to authenticated, service_role;

grant select, insert, update, delete on
  public.app_config,
  public.role_permissions,
  public.plan_spalten_rechte,
  public.mitarbeiter,
  public.baustellen,
  public.ansprechpartner,
  public.schichten,
  public.zuweisungen,
  public.presence,
  public.urlaub_konto,
  public.planungs_faelle,
  public.checkins,
  public.material_katalog,
  public.material_bestand,
  public.material_bewegungen
to authenticated;

grant select on public.event_log to authenticated;

grant all on all tables in schema public to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717100000_p2_notifications_tables.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717100000_p2_notifications_tables.sql — P2 : tables notifications,
-- push, erinnerungen, retours WhatsApp (PLAN-V2.md §2.8, §5)
-- =============================================================================
-- 1. notifications        — cloche unifiée (in-app), fan-out push asynchrone
--                           (push_gesendet_am posé par l'Edge Function P2 front)
-- 2. push_subscriptions   — endpoints Web Push VAPID par profil
-- 3. erinnerungen         — relances escaladantes (bestaetigung/tankbeleg/
--                           dokument_ablauf/ln_korrektur), scan périodique
-- 4. whatsapp_rueckmeldungen — retours WhatsApp saisis puis VALIDÉS par
--                           l'Einsatzleiter avant application (§19 du cahier)
-- + helpers benachrichtige_* (appelés par triggers & RPC, jamais par un client)
-- + RLS : notifications lisibles/màj (gelesen/bestaetigt) par l'empfänger seul,
--   push_subscriptions par le propriétaire, whatsapp/erinnerungen par Dispo.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.notification_prioritaet as enum (
  'info',      -- section « Infos » de la cloche
  'wichtig',   -- section « Zu erledigen »
  'kritisch'   -- accusé bestaetigt_am OBLIGATOIRE (§5)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.erinnerung_typ as enum (
  'bestaetigung',    -- Schicht-Bestätigung en retard (deadline app_config)
  'tankbeleg',       -- Beleg manquant après transaction (P3)
  'dokument_ablauf', -- document J-30/J-7 (P5)
  'ln_korrektur'     -- LN rejeté à corriger (P4)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.whatsapp_antwort as enum (
  'bestaetigt',
  'abgelehnt'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) notifications (§2.8). empfaenger = un PROFIL (compte connecté).
--    Écrites exclusivement par les triggers/RPC (security definer) — aucune
--    policy INSERT client. push_gesendet_am : posé par l'Edge Function
--    push-dispatch (service_role) après le fan-out Web Push.
-- ---------------------------------------------------------------------------
create table if not exists public.notifications (
  id               uuid primary key default gen_random_uuid(),
  empfaenger_id    uuid not null references public.profiles (id) on delete cascade,
  typ              text not null,              -- 'schicht_zuweisung', 'zuweisung_status', 'schicht_storniert', 'erinnerung_…', 'eskalation_…'
  prioritaet       public.notification_prioritaet not null default 'info',
  titel            text not null,
  text             text,
  ref_tabelle      text,
  ref_id           uuid,
  gelesen_am       timestamptz,
  bestaetigt_am    timestamptz,                -- accusé obligatoire si prioritaet='kritisch' (côté UI)
  push_gesendet_am timestamptz,
  created_at       timestamptz not null default now()
);
create index if not exists notifications_empfaenger_idx on public.notifications (empfaenger_id, created_at desc);
create index if not exists notifications_ungelesen_idx on public.notifications (empfaenger_id) where gelesen_am is null;
create index if not exists notifications_ref_idx on public.notifications (ref_tabelle, ref_id);
comment on table public.notifications is
  'Cloche unifiée (§5) : « Zu erledigen » (wichtig/kritisch) + « Infos ». Créées par triggers/RPC ; le client ne pose que gelesen_am/bestaetigt_am.';

-- ---------------------------------------------------------------------------
-- 3) push_subscriptions (§2.8) — endpoints Web Push VAPID. La purge des
--    endpoints 410 est faite par l'Edge Function push-dispatch (service_role).
-- ---------------------------------------------------------------------------
create table if not exists public.push_subscriptions (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles (id) on delete cascade,
  endpoint   text not null unique,
  keys       jsonb not null,                   -- {p256dh, auth}
  user_agent text,
  created_at timestamptz not null default now()
);
create index if not exists push_subscriptions_profile_idx on public.push_subscriptions (profile_id);

-- ---------------------------------------------------------------------------
-- 4) erinnerungen (§2.8, §5) — relances escaladantes.
--    stufe 1 = posée à la création (échéance = deadline) ;
--    échue en stufe 1 → rappel empfänger + Einsatzplaner, passe stufe 2 ;
--    échue en stufe 2 → escalade eskalation_rolle (kritisch), stufe 3, aktiv=false.
--    empfaenger_id nullable : un Mitarbeiter sans compte n'a pas de profil,
--    l'escalade Einsatzplaner/Teamleiter reste assurée.
-- ---------------------------------------------------------------------------
create table if not exists public.erinnerungen (
  id              uuid primary key default gen_random_uuid(),
  typ             public.erinnerung_typ not null,
  ref_tabelle     text,
  ref_id          uuid,
  empfaenger_id   uuid references public.profiles (id) on delete set null,
  naechste_am     timestamptz not null,
  stufe           int not null default 1,
  eskalation_rolle public.rolle not null default 'teamleiter',
  aktiv           boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index if not exists erinnerungen_faellig_idx on public.erinnerungen (naechste_am) where aktiv;
create index if not exists erinnerungen_ref_idx on public.erinnerungen (ref_tabelle, ref_id);
comment on table public.erinnerungen is
  'Relances escaladantes (§5) : scan par erinnerungen_verarbeiten() — pg_cron toutes les 5 min au staging, appel manuel/front en attendant.';

-- ---------------------------------------------------------------------------
-- 5) whatsapp_rueckmeldungen (§2.2, §19 du cahier) — le retour WhatsApp est
--    SAISI par un profil Dispo puis VALIDÉ par l'Einsatzleiter avant d'être
--    appliqué à la Zuweisung (l'horodatage le plus récent fait foi).
--    Écriture exclusivement via les RPC (aucune policy INSERT/UPDATE client).
-- ---------------------------------------------------------------------------
create table if not exists public.whatsapp_rueckmeldungen (
  id            uuid primary key default gen_random_uuid(),
  zuweisung_id  uuid not null references public.zuweisungen (id) on delete cascade,
  antwort       public.whatsapp_antwort not null,
  zeitpunkt     timestamptz not null default now(),  -- quand le MA a répondu sur WhatsApp
  notiz         text,
  erfasst_von   uuid references public.profiles (id),
  validiert_von uuid references public.profiles (id),
  validiert_am  timestamptz,
  angewendet    boolean not null default false,      -- true = statut appliqué à la Zuweisung
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists whatsapp_rueckmeldungen_zuweisung_idx on public.whatsapp_rueckmeldungen (zuweisung_id);
create index if not exists whatsapp_rueckmeldungen_offen_idx on public.whatsapp_rueckmeldungen (created_at) where validiert_am is null;

-- ---------------------------------------------------------------------------
-- 6) Triggers techniques : updated_at + audit (traçabilité du flux WhatsApp).
--    Pas d'audit sur notifications/erinnerungen : ce sont des DÉRIVÉES de
--    l'event_log, les auditer doublerait le volume sans information nouvelle.
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.erinnerungen;
create trigger trg_90_updated_at before update on public.erinnerungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.whatsapp_rueckmeldungen;
create trigger trg_90_updated_at before update on public.whatsapp_rueckmeldungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_99_audit on public.whatsapp_rueckmeldungen;
create trigger trg_99_audit after insert or update or delete on public.whatsapp_rueckmeldungen
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
-- 7) Helpers de notification — appelés par les triggers et RPC uniquement
--    (EXECUTE révoqué aux clients : un utilisateur ne forge pas de notification).
-- ---------------------------------------------------------------------------
create or replace function public.benachrichtige_profil(
  p_empfaenger  uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ref_tabelle text default null,
  p_ref_id      uuid default null
) returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, ref_tabelle, ref_id)
  values (p_empfaenger, p_typ, p_prioritaet, p_titel, p_text, p_ref_tabelle, p_ref_id)
  returning id into v_id;
  return v_id;
end $$;

-- Tous les comptes actifs liés à un Mitarbeiter (0..n profils).
create or replace function public.benachrichtige_mitarbeiter(
  p_mitarbeiter uuid,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ref_tabelle text default null,
  p_ref_id      uuid default null
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_profil uuid;
  v_n int := 0;
begin
  for v_profil in
    select p.id from public.profiles p
    where p.mitarbeiter_uuid = p_mitarbeiter and p.aktiv
  loop
    perform public.benachrichtige_profil(v_profil, p_typ, p_prioritaet, p_titel, p_text, p_ref_tabelle, p_ref_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

-- Tous les comptes actifs d'un rôle (Einsatzleiter, Einsatzplaner, Teamleiter…).
create or replace function public.benachrichtige_rolle(
  p_rolle       public.rolle,
  p_typ         text,
  p_prioritaet  public.notification_prioritaet,
  p_titel       text,
  p_text        text default null,
  p_ref_tabelle text default null,
  p_ref_id      uuid default null
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_profil uuid;
  v_n int := 0;
begin
  for v_profil in
    select p.id from public.profiles p
    where p.rolle = p_rolle and p.aktiv
  loop
    perform public.benachrichtige_profil(v_profil, p_typ, p_prioritaet, p_titel, p_text, p_ref_tabelle, p_ref_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end $$;

revoke execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) from public;
revoke execute on function public.benachrichtige_mitarbeiter(uuid, text, public.notification_prioritaet, text, text, text, uuid) from public;
revoke execute on function public.benachrichtige_rolle(public.rolle, text, public.notification_prioritaet, text, text, text, uuid) from public;
grant execute on function public.benachrichtige_profil(uuid, text, public.notification_prioritaet, text, text, text, uuid) to service_role;
grant execute on function public.benachrichtige_mitarbeiter(uuid, text, public.notification_prioritaet, text, text, text, uuid) to service_role;
grant execute on function public.benachrichtige_rolle(public.rolle, text, public.notification_prioritaet, text, text, text, uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 8) Protection UPDATE des notifications : un client (JWT) ne modifie QUE
--    gelesen_am et bestaetigt_am — tout le reste est figé (le serveur,
--    jwt_rolle() null, pose push_gesendet_am librement).
-- ---------------------------------------------------------------------------
create or replace function public.notification_update_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is null then
    return new;
  end if;
  if new.id               is distinct from old.id
     or new.empfaenger_id is distinct from old.empfaenger_id
     or new.typ           is distinct from old.typ
     or new.prioritaet    is distinct from old.prioritaet
     or new.titel         is distinct from old.titel
     or new.text          is distinct from old.text
     or new.ref_tabelle   is distinct from old.ref_tabelle
     or new.ref_id        is distinct from old.ref_id
     or new.push_gesendet_am is distinct from old.push_gesendet_am
     or new.created_at    is distinct from old.created_at then
    raise exception 'Nur gelesen_am/bestaetigt_am dürfen vom Empfänger geändert werden'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_00_schutz on public.notifications;
create trigger trg_00_schutz before update on public.notifications
  for each row execute function public.notification_update_schutz();

-- ---------------------------------------------------------------------------
-- 9) RLS — deny by default, policies ciblées (PLAN-V2.md §2.8 / tâche P2 §6).
-- ---------------------------------------------------------------------------
alter table public.notifications           enable row level security;
alter table public.push_subscriptions      enable row level security;
alter table public.erinnerungen            enable row level security;
alter table public.whatsapp_rueckmeldungen enable row level security;

-- notifications : l'empfänger seul lit et met à jour (gelesen/bestaetigt —
-- restreint par trg_00_schutz). Aucune policy INSERT/DELETE client.
drop policy if exists notifications_select on public.notifications;
create policy notifications_select on public.notifications
  for select to authenticated
  using (empfaenger_id = (select auth.uid()));
drop policy if exists notifications_update on public.notifications;
create policy notifications_update on public.notifications
  for update to authenticated
  using (empfaenger_id = (select auth.uid()))
  with check (empfaenger_id = (select auth.uid()));

-- push_subscriptions : le propriétaire gère les siennes, rien d'autre.
drop policy if exists push_subscriptions_eigene on public.push_subscriptions;
create policy push_subscriptions_eigene on public.push_subscriptions
  for all to authenticated
  using (profile_id = (select auth.uid()))
  with check (profile_id = (select auth.uid()));

-- erinnerungen : lecture Dispo (vue « qui n'a pas répondu » de l'Einsatzplaner).
-- Écriture : triggers/RPC/scan uniquement (security definer).
drop policy if exists erinnerungen_select on public.erinnerungen;
create policy erinnerungen_select on public.erinnerungen
  for select to authenticated
  using ((select public.authorize('erinnerungen.select')));

-- whatsapp_rueckmeldungen : lecture Dispo ; écriture via RPC uniquement.
drop policy if exists whatsapp_rueckmeldungen_select on public.whatsapp_rueckmeldungen;
create policy whatsapp_rueckmeldungen_select on public.whatsapp_rueckmeldungen
  for select to authenticated
  using ((select public.authorize('whatsapp.select')));

-- ---------------------------------------------------------------------------
-- 10) GRANTs minimaux (la RLS fait autorité, mais inutile d'ouvrir plus).
-- ---------------------------------------------------------------------------
grant select, update on public.notifications to authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant select on public.erinnerungen to authenticated;
grant select on public.whatsapp_rueckmeldungen to authenticated;
grant all on public.notifications, public.push_subscriptions,
             public.erinnerungen, public.whatsapp_rueckmeldungen to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717100001_p2_bestaetigung_rpcs.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717100001_p2_bestaetigung_rpcs.sql — P2 : RPC idempotents de Bestätigung
-- =============================================================================
-- PLAN-V2.md §1.1 (toute écriture métier passe par une RPC security definer,
-- client_request_id idempotent, event_log dans la même transaction) et §2.2 :
--   - schicht_bestaetigen / schicht_ablehnen / schicht_pendeln (réponse du MA)
--   - woche_bestaetigen(jahr, kw) — « Ganze Woche bestätigen » : confirme
--     atomiquement toutes les Zuweisungen offen/pendeln de la semaine ISO,
--     chacune à SA version courante, retourne le détail par Schicht
--   - whatsapp_rueckmeldung_erfassen / _validieren (§19 du cahier) — la
--     validation applique le statut à la Zuweisung, l'horodatage le plus
--     récent fait foi (une réponse app plus récente gagne)
--
-- Idempotence : la clé 'rpc:<nom>:<client_request_id>' passe par log_event
-- (table event_idempotenz, même transaction) — un rejeu retourne
-- bereits_verarbeitet=true sans réappliquer quoi que ce soit.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) zuweisungen.ablehnungsgrund — motif optionnel du refus (§2.2 : « le refus
--    reste unitaire, avec motif optionnel »).
-- ---------------------------------------------------------------------------
alter table public.zuweisungen add column if not exists ablehnungsgrund text;

-- Le motif appartient à la famille « status » (le MA le pose en refusant sa
-- propre Zuweisung) : ré-émission du contrôle colonne-par-colonne P1 avec
-- cette seule ligne en plus.
create or replace function public.pruefe_spalten_rechte()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_rolle text := public.jwt_rolle();
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if v_rolle is null then
    return new;
  end if;

  -- Colonnes TECHNIQUES : réservées aux triggers et au serveur (service_role /
  -- scripts de migration, jwt_rolle() null). AUCUN rôle applicatif ne les
  -- modifie directement — sinon un client pourrait forger la version d'un
  -- Schicht (règle verte) ou corrompre la mémoire d'agrégat verbucht_*.
  if tg_table_name = 'schichten' then
    if new.version       is distinct from old.version
       or new.source_key is distinct from old.source_key
       or new.created_by is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »schichten« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'zuweisungen' then
    if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
       or new.verbucht_tag is distinct from old.verbucht_tag
       or new.verbucht_min is distinct from old.verbucht_min
       or new.created_by   is distinct from old.created_by
       or new.created_at   is distinct from old.created_at then
      raise exception 'Technische Spalten von »zuweisungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  elsif tg_table_name = 'material_bewegungen' then
    if new.created_by    is distinct from old.created_by
       or new.created_at is distinct from old.created_at then
      raise exception 'Technische Spalten von »material_bewegungen« sind für Clients gesperrt'
        using errcode = '42501';
    end if;
  end if;

  if tg_table_name = 'schichten' then
    perform public.spalte_pruefen(v_rolle, 'datum',     new.datum        is distinct from old.datum);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.von          is distinct from old.von);
    perform public.spalte_pruefen(v_rolle, 'uhrzeit',   new.bis          is distinct from old.bis);
    perform public.spalte_pruefen(v_rolle, 'baustelle', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'typ',       new.typ          is distinct from old.typ);
    perform public.spalte_pruefen(v_rolle, 'status',    new.status       is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'kritisch',  new.kritisch     is distinct from old.kritisch);
    perform public.spalte_pruefen(v_rolle, 'notiz',     new.notiz        is distinct from old.notiz);

  elsif tg_table_name = 'zuweisungen' then
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.schicht_id     is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'mitarbeiter', new.mitarbeiter_id is distinct from old.mitarbeiter_id);
    perform public.spalte_pruefen(v_rolle, 'funktion',    new.funktion       is distinct from old.funktion);
    perform public.spalte_pruefen(v_rolle, 'status',      new.status                 is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'status',      new.bestaetigte_version    is distinct from old.bestaetigte_version);
    perform public.spalte_pruefen(v_rolle, 'status',      new.antwort_am             is distinct from old.antwort_am);
    perform public.spalte_pruefen(v_rolle, 'status',      new.ablehnungsgrund        is distinct from old.ablehnungsgrund);
    -- Métadonnées de Bestätigung : réservées aux profils Dispo — le MA (famille
    -- « status » seulement) ne repousse pas sa deadline et ne se « valide »
    -- pas lui-même un retour WhatsApp.
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.deadline_am            is distinct from old.deadline_am);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.quelle                 is distinct from old.quelle);
    perform public.spalte_pruefen(v_rolle, 'bestaetigung_meta', new.whatsapp_validiert_von is distinct from old.whatsapp_validiert_von);
    perform public.spalte_pruefen(v_rolle, 'mit_auto',    new.mit_auto    is distinct from old.mit_auto);
    perform public.spalte_pruefen(v_rolle, 'fahrzeug_id', new.fahrzeug_id is distinct from old.fahrzeug_id);

  elsif tg_table_name = 'material_bewegungen' then
    perform public.spalte_pruefen(v_rolle, 'material', new.material_id  is distinct from old.material_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.menge        is distinct from old.menge);
    perform public.spalte_pruefen(v_rolle, 'material', new.richtung     is distinct from old.richtung);
    perform public.spalte_pruefen(v_rolle, 'material', new.schicht_id   is distinct from old.schicht_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.baustelle_id is distinct from old.baustelle_id);
    perform public.spalte_pruefen(v_rolle, 'material', new.notiz        is distinct from old.notiz);
    perform public.spalte_pruefen(v_rolle, 'material_status',   new.status   is distinct from old.status);
    perform public.spalte_pruefen(v_rolle, 'material_standort', new.standort is distinct from old.standort);
  end if;

  return new;
end $$;

-- ---------------------------------------------------------------------------
-- 2) Helper interne : applique une réponse (statut) à une Zuweisung sous
--    josan.intern (les champs quelle/whatsapp_validiert_von relèvent de la
--    famille bestaetigung_meta, interdite au MA en écriture directe — c'est
--    précisément le rôle de la RPC de les poser correctement).
--    bestaetigt → bestaetigte_version = version COURANTE du Schicht.
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_antwort_anwenden(
  p_zuweisung     uuid,
  p_status        public.zuweisung_status,
  p_grund         text,
  p_quelle        public.bestaetigung_quelle,
  p_antwort_am    timestamptz,
  p_validiert_von uuid
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
begin
  select z2.id, z2.schicht_id, s.version as schicht_version
    into z
    from public.zuweisungen z2
    join public.schichten s on s.id = z2.schicht_id
    where z2.id = p_zuweisung
    for update of z2;
  if not found then
    raise exception 'Zuweisung % nicht gefunden', p_zuweisung;
  end if;

  perform set_config('josan.intern', 'on', true);
  update public.zuweisungen set
    status                 = p_status,
    bestaetigte_version    = case when p_status = 'bestaetigt' then z.schicht_version else bestaetigte_version end,
    antwort_am             = p_antwort_am,
    ablehnungsgrund        = case when p_status = 'abgelehnt' then p_grund else null end,
    quelle                 = p_quelle,
    whatsapp_validiert_von = p_validiert_von
  where id = p_zuweisung;
  perform set_config('josan.intern', '', true);

  return jsonb_build_object(
    'zuweisung_id', p_zuweisung,
    'schicht_id', z.schicht_id,
    'status', p_status,
    'bestaetigte_version', case when p_status = 'bestaetigt' then z.schicht_version else null end
  );
end $$;

revoke execute on function public.zuweisung_antwort_anwenden(uuid, public.zuweisung_status, text, public.bestaetigung_quelle, timestamptz, uuid) from public;
grant execute on function public.zuweisung_antwort_anwenden(uuid, public.zuweisung_status, text, public.bestaetigung_quelle, timestamptz, uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 3) Cœur commun des trois RPC unitaires du Mitarbeiter (bestaetigen /
--    ablehnen / pendeln) : contrôle de propriété, gate d'idempotence,
--    application, retour jsonb.
-- ---------------------------------------------------------------------------
create or replace function public.rpc_schicht_antwort(
  p_zuweisung  uuid,
  p_status     public.zuweisung_status,
  p_grund      text,
  p_request_id text,
  p_rpc_name   text
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma uuid := public.eigene_mitarbeiter_id();
  z record;
  v_ev bigint;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;

  select z2.id, z2.status, z2.bestaetigte_version, z2.mitarbeiter_id, s.status as schicht_status
    into z
    from public.zuweisungen z2
    join public.schichten s on s.id = z2.schicht_id
    where z2.id = p_zuweisung
    for update of z2;
  if not found or z.mitarbeiter_id is distinct from v_ma then
    raise exception 'Zuweisung nicht gefunden oder gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;
  if p_status = 'bestaetigt' and not public.schicht_zaehlt(z.schicht_status) then
    raise exception 'Schicht ist storniert/ausgefallen — Bestätigung nicht möglich';
  end if;

  -- Gate d'idempotence (event_log/event_idempotenz, même transaction).
  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.' || p_rpc_name, 'zuweisungen', p_zuweisung,
      jsonb_build_object('status', p_status, 'grund', p_grund, 'request_id', p_request_id),
      'rpc:' || p_rpc_name || ':' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object(
        'bereits_verarbeitet', true,
        'zuweisung_id', p_zuweisung,
        'status', z.status,
        'bestaetigte_version', z.bestaetigte_version
      );
    end if;
  else
    perform public.log_event(
      'rpc.' || p_rpc_name, 'zuweisungen', p_zuweisung,
      jsonb_build_object('status', p_status, 'grund', p_grund)
    );
  end if;

  return public.zuweisung_antwort_anwenden(p_zuweisung, p_status, p_grund, 'app', now(), null)
         || jsonb_build_object('bereits_verarbeitet', false);
end $$;

revoke execute on function public.rpc_schicht_antwort(uuid, public.zuweisung_status, text, text, text) from public;
grant execute on function public.rpc_schicht_antwort(uuid, public.zuweisung_status, text, text, text) to service_role;

-- Les trois RPC publiques du Mitarbeiter.
create or replace function public.schicht_bestaetigen(p_zuweisung_id uuid, p_request_id text default null)
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select public.rpc_schicht_antwort(p_zuweisung_id, 'bestaetigt', null, p_request_id, 'schicht_bestaetigen')
$$;

create or replace function public.schicht_ablehnen(p_zuweisung_id uuid, p_grund text default null, p_request_id text default null)
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select public.rpc_schicht_antwort(p_zuweisung_id, 'abgelehnt', p_grund, p_request_id, 'schicht_ablehnen')
$$;

create or replace function public.schicht_pendeln(p_zuweisung_id uuid, p_request_id text default null)
returns jsonb
language sql
security definer set search_path = public, pg_temp
as $$
  select public.rpc_schicht_antwort(p_zuweisung_id, 'pendeln', null, p_request_id, 'schicht_pendeln')
$$;

grant execute on function public.schicht_bestaetigen(uuid, text) to authenticated, service_role;
grant execute on function public.schicht_ablehnen(uuid, text, text) to authenticated, service_role;
grant execute on function public.schicht_pendeln(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) woche_bestaetigen(jahr, kw) — « Ganze Woche bestätigen » (§2.2, §4.3).
--    Confirme ATOMIQUEMENT toutes les Zuweisungen offen/pendeln du MA courant
--    pour la semaine ISO (jahr = isoyear, kw = semaine ISO), chacune à la
--    version courante de SON Schicht ; les abgelehnt ne sont pas touchées ;
--    les Schichten storniert/Ausfall sont ignorés. Retourne le détail.
-- ---------------------------------------------------------------------------
create or replace function public.woche_bestaetigen(p_jahr int, p_kw int, p_request_id text default null)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma uuid := public.eigene_mitarbeiter_id();
  r record;
  v_detail jsonb := '[]'::jsonb;
  v_n int := 0;
  v_ev bigint;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;
  if p_kw < 1 or p_kw > 53 then
    raise exception 'Ungültige Kalenderwoche: %', p_kw;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.woche_bestaetigen', null, null,
      jsonb_build_object('jahr', p_jahr, 'kw', p_kw, 'mitarbeiter_id', v_ma, 'request_id', p_request_id),
      'rpc:woche_bestaetigen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'jahr', p_jahr, 'kw', p_kw,
                                'bestaetigt_anzahl', 0, 'schichten', '[]'::jsonb);
    end if;
  else
    perform public.log_event(
      'rpc.woche_bestaetigen', null, null,
      jsonb_build_object('jahr', p_jahr, 'kw', p_kw, 'mitarbeiter_id', v_ma)
    );
  end if;

  for r in
    select z.id as zuweisung_id, z.status as vorher, s.id as schicht_id,
           s.datum, s.version, b.name as baustelle
    from public.zuweisungen z
    join public.schichten s on s.id = z.schicht_id
    join public.baustellen b on b.id = s.baustelle_id
    where z.mitarbeiter_id = v_ma
      and z.status in ('offen', 'pendeln')
      and public.schicht_zaehlt(s.status)
      and extract(isoyear from s.datum)::int = p_jahr
      and extract(week from s.datum)::int = p_kw
    order by s.datum, s.von
    for update of z
  loop
    perform public.zuweisung_antwort_anwenden(r.zuweisung_id, 'bestaetigt', null, 'app', now(), null);
    v_detail := v_detail || jsonb_build_object(
      'zuweisung_id', r.zuweisung_id,
      'schicht_id', r.schicht_id,
      'datum', to_char(r.datum, 'YYYY-MM-DD'),
      'baustelle', r.baustelle,
      'bestaetigte_version', r.version,
      'vorher', r.vorher
    );
    v_n := v_n + 1;
  end loop;

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'jahr', p_jahr, 'kw', p_kw,
    'bestaetigt_anzahl', v_n,
    'schichten', v_detail
  );
end $$;

grant execute on function public.woche_bestaetigen(int, int, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) whatsapp_rueckmeldung_erfassen — un profil Dispo (whatsapp.erfassen)
--    consigne la réponse reçue sur WhatsApp. RIEN n'est appliqué à la
--    Zuweisung avant validation (§19 : l'Einsatzleiter prüft et valide).
-- ---------------------------------------------------------------------------
create or replace function public.whatsapp_rueckmeldung_erfassen(
  p_zuweisung_id uuid,
  p_antwort      public.whatsapp_antwort,
  p_zeitpunkt    timestamptz default now(),
  p_notiz        text default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id uuid;
  v_ev bigint;
begin
  if not public.authorize('whatsapp.erfassen') then
    raise exception 'Keine Berechtigung (whatsapp.erfassen)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.zuweisungen where id = p_zuweisung_id) then
    raise exception 'Zuweisung % nicht gefunden', p_zuweisung_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.whatsapp_erfassen', 'zuweisungen', p_zuweisung_id,
      jsonb_build_object('antwort', p_antwort, 'zeitpunkt', p_zeitpunkt, 'request_id', p_request_id),
      'rpc:whatsapp_erfassen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true);
    end if;
  else
    perform public.log_event(
      'rpc.whatsapp_erfassen', 'zuweisungen', p_zuweisung_id,
      jsonb_build_object('antwort', p_antwort, 'zeitpunkt', p_zeitpunkt)
    );
  end if;

  insert into public.whatsapp_rueckmeldungen (zuweisung_id, antwort, zeitpunkt, notiz, erfasst_von)
  values (p_zuweisung_id, p_antwort, coalesce(p_zeitpunkt, now()), p_notiz, auth.uid())
  returning id into v_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'id', v_id);
end $$;

grant execute on function public.whatsapp_rueckmeldung_erfassen(uuid, public.whatsapp_antwort, timestamptz, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) whatsapp_rueckmeldung_validieren — l'Einsatzleiter (whatsapp.validieren)
--    valide ou écarte le retour. Validation acceptée → le statut est appliqué
--    à la Zuweisung SAUF si le MA a répondu dans l'app PLUS RÉCEMMENT que le
--    message WhatsApp (l'horodatage le plus récent fait foi) — dans ce cas
--    la Rückmeldung est marquée validée mais non appliquée.
-- ---------------------------------------------------------------------------
create or replace function public.whatsapp_rueckmeldung_validieren(
  p_id         uuid,
  p_akzeptiert boolean,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  z record;
  v_ev bigint;
  v_angewendet boolean := false;
  v_grund text := null;
begin
  if not public.authorize('whatsapp.validieren') then
    raise exception 'Keine Berechtigung (whatsapp.validieren)' using errcode = '42501';
  end if;

  select * into r from public.whatsapp_rueckmeldungen where id = p_id for update;
  if not found then
    raise exception 'Rückmeldung % nicht gefunden', p_id;
  end if;
  if r.validiert_am is not null then
    -- Déjà traitée : idempotence par l'état, quel que soit le request_id.
    return jsonb_build_object('bereits_verarbeitet', true, 'id', p_id, 'angewendet', r.angewendet);
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.whatsapp_validieren', 'whatsapp_rueckmeldungen', p_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'request_id', p_request_id),
      'rpc:whatsapp_validieren:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'id', p_id, 'angewendet', r.angewendet);
    end if;
  else
    perform public.log_event(
      'rpc.whatsapp_validieren', 'whatsapp_rueckmeldungen', p_id,
      jsonb_build_object('akzeptiert', p_akzeptiert)
    );
  end if;

  select z2.id, z2.antwort_am into z
    from public.zuweisungen z2 where z2.id = r.zuweisung_id for update;

  if p_akzeptiert then
    if z.antwort_am is not null and z.antwort_am >= r.zeitpunkt then
      v_grund := 'app_antwort_neuer';  -- la réponse app est plus récente : elle fait foi
    else
      perform public.zuweisung_antwort_anwenden(
        r.zuweisung_id,
        (r.antwort::text)::public.zuweisung_status,
        r.notiz,
        'whatsapp',
        r.zeitpunkt,
        auth.uid()
      );
      v_angewendet := true;
    end if;
  else
    v_grund := 'vom_pruefer_verworfen';
  end if;

  update public.whatsapp_rueckmeldungen
    set validiert_von = auth.uid(), validiert_am = now(), angewendet = v_angewendet
    where id = p_id;

  perform public.log_event(
    'whatsapp_rueckmeldung.validiert', 'whatsapp_rueckmeldungen', p_id,
    jsonb_build_object('angewendet', v_angewendet, 'grund', v_grund, 'zuweisung_id', r.zuweisung_id)
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'id', p_id, 'angewendet', v_angewendet, 'grund', v_grund);
end $$;

grant execute on function public.whatsapp_rueckmeldung_validieren(uuid, boolean, text) to authenticated, service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717100002_p2_notification_triggers.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717100002_p2_notification_triggers.sql — P2 : chaînes d'événements
-- notifiables (PLAN-V2.md §5) + scan des erinnerungen + durcissement created_by
-- =============================================================================
--   1. deadline de Bestätigung REPOSÉE quand le Schicht change (version++)
--   2. Zuweisung créée / Schicht modifié → notification MA (wichtig) +
--      erinnerung bestaetigung (échéance = deadline app_config)
--   3. Changement de statut MA (bestaetigt/abgelehnt/pendeln) → notification
--      Einsatzleiter ET Einsatzplaner (§19 : corrige le manque) ; la réponse
--      définitive désactive l'erinnerung. Couvre aussi presence→pendeln (P1) :
--      la cascade du trigger P1 passe le statut à pendeln → notification ici.
--   4. Schicht storniert / ausfall_* → « Baustelle storniert » aux MA concernés
--   5. Retour WhatsApp saisi → notification Einsatzleiter (file de validation)
--   6. erinnerungen_verarbeiten() — relances escaladantes : échue stufe 1 →
--      rappel empfänger + Einsatzplaner (stufe 2) ; échue stufe 2 → escalade
--      eskalation_rolle en kritisch (stufe 3, aktiv=false). pg_cron toutes les
--      5 min au staging (bloc conditionnel), appelable manuellement/front.
--   7. created_by forcé à auth.uid() à l'INSERT pour les clients JWT
--      (durcissement reporté de P1) sur schichten/zuweisungen/material_bewegungen.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Erinnerung de Bestätigung : upsert (une seule ligne par Zuweisung).
-- ---------------------------------------------------------------------------
create or replace function public.bestaetigung_erinnerung_setzen(
  p_zuweisung   uuid,
  p_mitarbeiter uuid,
  p_naechste    timestamptz
) returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_profil uuid;
begin
  select p.id into v_profil
    from public.profiles p
    where p.mitarbeiter_uuid = p_mitarbeiter and p.aktiv
    order by p.created_at
    limit 1;

  update public.erinnerungen
    set stufe = 1,
        naechste_am = coalesce(p_naechste, now() + interval '24 hours'),
        aktiv = true,
        empfaenger_id = coalesce(v_profil, empfaenger_id)
    where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = p_zuweisung;
  if not found then
    insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
    values ('bestaetigung', 'zuweisungen', p_zuweisung, v_profil,
            coalesce(p_naechste, now() + interval '24 hours'), 1, 'teamleiter');
  end if;
end $$;

revoke execute on function public.bestaetigung_erinnerung_setzen(uuid, uuid, timestamptz) from public;
grant execute on function public.bestaetigung_erinnerung_setzen(uuid, uuid, timestamptz) to service_role;

-- ---------------------------------------------------------------------------
-- 2) BEFORE UPDATE zuweisungen : le Schicht a changé (version propagée par la
--    cascade P1) → la coche saute (règle verte) ET la deadline repart
--    (app_config deadline_bestaetigung_h) — sauf pour un refus déjà acté.
--    trg_06 : après trg_00 (contrôle colonnes) et trg_05 (basis).
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_deadline_reset()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_stunden numeric;
begin
  if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
     and new.status <> 'abgelehnt' then
    select (value #>> '{}')::numeric into v_stunden
      from public.app_config where key = 'deadline_bestaetigung_h';
    new.deadline_am := now() + make_interval(hours => coalesce(v_stunden, 24)::int);
  end if;
  return new;
end $$;

drop trigger if exists trg_06_deadline_reset on public.zuweisungen;
create trigger trg_06_deadline_reset before update on public.zuweisungen
  for each row execute function public.zuweisung_deadline_reset();

-- ---------------------------------------------------------------------------
-- 3) AFTER INSERT/UPDATE/DELETE zuweisungen : notifications + erinnerungen.
--    trg_70 : après les triggers métier (05/20), avant l'audit (99).
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  s record;
  v_ma_name text;
  v_prio public.notification_prioritaet;
  v_status_label text;
begin
  -- DELETE (y compris cascade de la suppression d'un Schicht) : plus rien à relancer.
  if tg_op = 'DELETE' then
    update public.erinnerungen set aktiv = false
      where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = old.id and aktiv;
    return old;
  end if;

  -- Contexte du Schicht (titres parlants).
  select s2.datum, s2.von, s2.bis, b.name as baustelle
    into s
    from public.schichten s2
    join public.baustellen b on b.id = s2.baustelle_id
    where s2.id = new.schicht_id;

  -- a) Nouvelle proposition : INSERT offen, ou statut remis à offen (Tausch P5).
  --    (Les INSERT déjà bestaetigt — migration §6, seed démo — ne notifient pas.)
  if (tg_op = 'INSERT' and new.status = 'offen')
     or (tg_op = 'UPDATE' and new.status is distinct from old.status and new.status = 'offen') then
    perform public.benachrichtige_mitarbeiter(
      new.mitarbeiter_id, 'schicht_zuweisung', 'wichtig',
      format('Neue Schicht am %s', to_char(s.datum, 'DD.MM.YYYY')),
      format('%s — bitte bestätigen oder ablehnen.', s.baustelle),
      'zuweisungen', new.id
    );
    perform public.bestaetigung_erinnerung_setzen(new.id, new.mitarbeiter_id, new.deadline_am);
  end if;

  if tg_op = 'INSERT' then
    return new;
  end if;

  -- b) Schicht modifié (version++ propagée) : la coche a sauté → re-Bestätigung.
  if new.aktuelle_schicht_version is distinct from old.aktuelle_schicht_version
     and new.status <> 'abgelehnt' then
    perform public.benachrichtige_mitarbeiter(
      new.mitarbeiter_id, 'schicht_geaendert', 'wichtig',
      format('Schicht geändert (%s)', to_char(s.datum, 'DD.MM.YYYY')),
      format('%s — bitte neu bestätigen.', s.baustelle),
      'zuweisungen', new.id
    );
    perform public.bestaetigung_erinnerung_setzen(new.id, new.mitarbeiter_id, new.deadline_am);
  end if;

  -- c) Réponse du MA (bestaetigt/abgelehnt/pendeln) → Einsatzleiter ET
  --    Einsatzplaner (§5, corrige le manque §19). Couvre presence→pendeln.
  if new.status is distinct from old.status
     and new.status in ('bestaetigt', 'abgelehnt', 'pendeln') then
    select m.name into v_ma_name from public.mitarbeiter m where m.id = new.mitarbeiter_id;
    v_status_label := case new.status
      when 'bestaetigt' then 'bestätigt'
      when 'abgelehnt'  then 'abgelehnt'
      else 'pendelnd'
    end;
    v_prio := case when new.status = 'bestaetigt' then 'info' else 'wichtig' end;

    perform public.benachrichtige_rolle(
      'einsatzleiter', 'zuweisung_status', v_prio,
      format('%s: %s', coalesce(v_ma_name, 'Mitarbeiter'), v_status_label),
      format('Schicht am %s (%s)%s', to_char(s.datum, 'DD.MM.YYYY'), s.baustelle,
             case when new.status = 'abgelehnt' and new.ablehnungsgrund is not null
                  then ' — Grund: ' || new.ablehnungsgrund else '' end),
      'zuweisungen', new.id
    );
    perform public.benachrichtige_rolle(
      'einsatzplaner', 'zuweisung_status', v_prio,
      format('%s: %s', coalesce(v_ma_name, 'Mitarbeiter'), v_status_label),
      format('Schicht am %s (%s)%s', to_char(s.datum, 'DD.MM.YYYY'), s.baustelle,
             case when new.status = 'abgelehnt' and new.ablehnungsgrund is not null
                  then ' — Grund: ' || new.ablehnungsgrund else '' end),
      'zuweisungen', new.id
    );

    -- Réponse définitive → plus de relance.
    if new.status in ('bestaetigt', 'abgelehnt') then
      update public.erinnerungen set aktiv = false
        where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = new.id and aktiv;
    end if;
  end if;

  return new;
end $$;

drop trigger if exists trg_70_benachrichtigung on public.zuweisungen;
create trigger trg_70_benachrichtigung after insert or update or delete on public.zuweisungen
  for each row execute function public.zuweisung_benachrichtigen();

-- ---------------------------------------------------------------------------
-- 4) AFTER UPDATE schichten : storniert / ausfall_bezahlt / ausfall_unbezahlt
--    → notification « Baustelle storniert » à chaque MA concerné (§3 du
--    cahier : le message dit SIMPLEMENT que la Baustelle est stornierte ;
--    la règle Lohn de l'ausfall_bezahlt arrive en P7) + relances coupées.
-- ---------------------------------------------------------------------------
create or replace function public.schicht_storno_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
begin
  if new.status in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt')
     and old.status not in ('storniert', 'ausfall_bezahlt', 'ausfall_unbezahlt') then
    for z in
      select zw.id, zw.mitarbeiter_id
      from public.zuweisungen zw
      where zw.schicht_id = new.id and zw.status <> 'abgelehnt'
    loop
      perform public.benachrichtige_mitarbeiter(
        z.mitarbeiter_id, 'schicht_storniert', 'wichtig',
        'Baustelle storniert',
        format('Die Schicht am %s findet nicht statt.', to_char(new.datum, 'DD.MM.YYYY')),
        'zuweisungen', z.id
      );
      update public.erinnerungen set aktiv = false
        where typ = 'bestaetigung' and ref_tabelle = 'zuweisungen' and ref_id = z.id and aktiv;
    end loop;
  end if;
  return new;
end $$;

drop trigger if exists trg_70_storno_benachrichtigung on public.schichten;
create trigger trg_70_storno_benachrichtigung after update on public.schichten
  for each row execute function public.schicht_storno_benachrichtigen();

-- ---------------------------------------------------------------------------
-- 5) AFTER INSERT whatsapp_rueckmeldungen : file de validation de
--    l'Einsatzleiter (§5 : « Retour WhatsApp saisi → Einsatzleiter »).
-- ---------------------------------------------------------------------------
create or replace function public.whatsapp_eingang_benachrichtigen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v record;
begin
  select m.name as ma_name, s.datum
    into v
    from public.zuweisungen z
    join public.mitarbeiter m on m.id = z.mitarbeiter_id
    join public.schichten s on s.id = z.schicht_id
    where z.id = new.zuweisung_id;

  perform public.benachrichtige_rolle(
    'einsatzleiter', 'whatsapp_eingang', 'wichtig',
    'WhatsApp-Rückmeldung zu prüfen',
    format('%s: %s — Schicht am %s.', coalesce(v.ma_name, 'Mitarbeiter'), new.antwort,
           to_char(v.datum, 'DD.MM.YYYY')),
    'whatsapp_rueckmeldungen', new.id
  );
  return new;
end $$;

drop trigger if exists trg_70_eingang on public.whatsapp_rueckmeldungen;
create trigger trg_70_eingang after insert on public.whatsapp_rueckmeldungen
  for each row execute function public.whatsapp_eingang_benachrichtigen();

-- ---------------------------------------------------------------------------
-- 6) erinnerungen_verarbeiten() — scan des relances échues (§5).
--    Échue stufe 1 → rappel empfänger (wichtig) + Einsatzplaner (vue « qui n'a
--    pas répondu »), stufe 2, prochaine échéance + erinnerung_stufen_intervall_h.
--    Échue stufe 2 → escalade eskalation_rolle (kritisch), stufe 3, aktiv=false.
--    Appelée par pg_cron toutes les 5 min au staging, manuellement/front d'ici là.
-- ---------------------------------------------------------------------------
create or replace function public.erinnerungen_verarbeiten()
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_n int := 0;
  v_intervall numeric;
  v_titel text;
begin
  select (value #>> '{}')::numeric into v_intervall
    from public.app_config where key = 'erinnerung_stufen_intervall_h';
  v_intervall := coalesce(v_intervall, 12);

  for r in
    select * from public.erinnerungen
    where aktiv and naechste_am <= now()
    order by naechste_am
    for update
  loop
    v_titel := case r.typ
      when 'bestaetigung'    then 'Schicht-Bestätigung steht aus'
      when 'tankbeleg'       then 'Tankbeleg fehlt'
      when 'dokument_ablauf' then 'Dokument läuft ab'
      else                        'Leistungsnachweis korrigieren'
    end;

    if r.stufe <= 1 then
      -- Rappel à l'empfänger + visibilité Einsatzplaner.
      if r.empfaenger_id is not null then
        perform public.benachrichtige_profil(
          r.empfaenger_id, 'erinnerung_' || r.typ, 'wichtig',
          format('Erinnerung: %s', v_titel),
          'Bitte so bald wie möglich reagieren.',
          r.ref_tabelle, r.ref_id
        );
      end if;
      perform public.benachrichtige_rolle(
        'einsatzplaner', 'erinnerung_offen', 'wichtig',
        format('Unbeantwortet: %s', v_titel),
        'Erinnerung verschickt — Eskalation bei weiterer Nichtreaktion.',
        r.ref_tabelle, r.ref_id
      );
      update public.erinnerungen
        set stufe = 2, naechste_am = now() + make_interval(hours => v_intervall::int)
        where id = r.id;
    else
      -- Stufe >= 2 échue → escalade au rôle configuré, relance terminée.
      perform public.benachrichtige_rolle(
        r.eskalation_rolle, 'eskalation_' || r.typ, 'kritisch',
        format('Eskalation: %s', v_titel),
        'Keine Reaktion trotz Erinnerung — bitte übernehmen.',
        r.ref_tabelle, r.ref_id
      );
      update public.erinnerungen
        set stufe = 3, aktiv = false
        where id = r.id;
      perform public.log_event(
        'erinnerung.eskaliert', 'erinnerungen', r.id,
        jsonb_build_object('typ', r.typ, 'ref_tabelle', r.ref_tabelle,
                           'ref_id', r.ref_id, 'eskalation_rolle', r.eskalation_rolle)
      );
    end if;
    v_n := v_n + 1;
  end loop;

  return v_n;
end $$;

-- Appelable par le front (profils Dispo) en attendant pg_cron : le scan ne
-- fait qu'avancer des relances échues, quel que soit l'appelant.
grant execute on function public.erinnerungen_verarbeiten() to authenticated, service_role;

-- pg_cron : toutes les 5 min — ACTIVÉ AU STAGING (PGlite n'a pas pg_cron).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule(
      'erinnerungen-verarbeiten',
      '*/5 * * * *',
      $job$ select public.erinnerungen_verarbeiten() $job$
    );
  else
    raise notice 'pg_cron absent — job "erinnerungen-verarbeiten" à activer au staging/prod.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 7) Durcissement reporté de P1 : created_by forcé à auth.uid() à l'INSERT
--    pour les clients JWT — un client ne signe pas au nom d'un autre. Les
--    écritures serveur (service_role, scripts de migration §6 : jwt_rolle()
--    null) gardent leur created_by (rejeu d'historique).
--    trg_04 : avant trg_05_basis.
-- ---------------------------------------------------------------------------
create or replace function public.erzwinge_created_by()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.created_by := auth.uid();
  end if;
  return new;
end $$;

drop trigger if exists trg_04_created_by on public.schichten;
create trigger trg_04_created_by before insert on public.schichten
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.zuweisungen;
create trigger trg_04_created_by before insert on public.zuweisungen
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.material_bewegungen;
create trigger trg_04_created_by before insert on public.material_bewegungen
  for each row execute function public.erzwinge_created_by();

-- >>>>>>>>>>>>>>>>>>>> 20260717200000_p3_fuhrpark_dateien.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717200000_p3_fuhrpark_dateien.sql — P3 : Fuhrpark + table dateien
-- =============================================================================
-- PLAN-V2.md §2.3 (fahrzeuge, fahrzeug_zuordnungen, fahrzeug_ereignisse,
-- fahrzeug_kosten) et §2.9 (dateien — le path est immuable, le statut vit ici).
-- Cahier des charges §6 (profil Fuhrpark) et §7 (Verwaltung saisit les
-- dépenses véhicules, remontent chez le Statistiker).
--
--   1. dateien : registre des fichiers (Storage) — créée ICI car les tables
--      P3 (ereignisse, kosten, anfragen, tankbelege) la référencent ; les FK
--      laissées ouvertes en P1 (presence.datei_id) sont posées maintenant.
--   2. fahrzeuge : kennzeichen unique, typ auto/bus, verbrauch_l_100km
--      nullable (le Bus lit app_config par défaut), tuev_bis, status,
--      aktueller_mitarbeiter_id.
--   3. fahrzeug_zuordnungen : HISTORIQUE von/bis, maintenu automatiquement
--      par trigger quand aktueller_mitarbeiter_id change.
--   4. fahrzeug_ereignisse (panne/unfall/wartung/tuev/sonstiges, kosten,
--      datei_id) + fahrzeug_kosten (kfz_steuer/versicherung/leasing/
--      reparatur/sonstiges, betrag, datum, beleg datei_id).
--   5. RLS : fahrzeuge lisibles par tout compte connecté (le MA choisit sa
--      voiture dans l'Anfrage Kraftstoff) ; fuhrpark rw sur fahrzeuge* ;
--      Verwaltung écrit les fahrzeug_kosten ; GF/TL/Statistiker ro.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.datei_status as enum (
  'neu',
  'in_bearbeitung',
  'bearbeitet',
  'archiviert',
  'geloescht'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.fahrzeug_typ as enum ('auto', 'bus');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.fahrzeug_status as enum (
  'verfuegbar',
  'unterwegs',
  'werkstatt',
  'stillgelegt'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.fahrzeug_ereignis_typ as enum (
  'panne',
  'unfall',
  'wartung',
  'tuev',
  'sonstiges'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.fahrzeug_kosten_typ as enum (
  'kfz_steuer',
  'versicherung',
  'leasing',
  'reparatur',
  'sonstiges'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) dateien (§2.9) — le path est IMMUABLE, l'archivage ne déplace jamais le
--    fichier : seul le statut change. Les policies Storage s'appuieront sur
--    une jointure dateien (P3 front / staging), pas sur le préfixe du path.
-- ---------------------------------------------------------------------------
create table if not exists public.dateien (
  id            uuid primary key default gen_random_uuid(),
  bucket        text not null default 'dateien',
  pfad          text not null,
  mime          text,
  groesse_bytes bigint,
  klassifikation text,                -- 'tankbeleg', 'au', 'foto', 'beleg', …
  ref_tabelle   text,
  ref_id        uuid,
  status        public.datei_status not null default 'neu',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references public.profiles (id),
  unique (bucket, pfad)
);
create index if not exists dateien_ref_idx on public.dateien (ref_tabelle, ref_id);
comment on table public.dateien is
  'Registre des fichiers Storage (§2.9). Path immuable, cycle de vie via status ; purge cron des geloescht > 30 j au staging.';

-- Un client JWT ne signe pas au nom d'un autre et ne choisit pas le statut.
create or replace function public.datei_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.created_by := auth.uid();
    new.status := 'neu';
  end if;
  return new;
end $$;

drop trigger if exists trg_04_basis on public.dateien;
create trigger trg_04_basis before insert on public.dateien
  for each row execute function public.datei_basis();

-- FK laissée ouverte en P1 : presence.datei_id (AU/Krankmeldung).
do $$ begin
alter table public.presence
  add constraint presence_datei_fk foreign key (datei_id) references public.dateien (id);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 3) fahrzeuge (§2.3). verbrauch_l_100km nullable : si null, le calcul
--    Kraftstoff lit app_config kraftstoff_verbrauch_<typ>_l100 (le Bus est
--    programmable — cahier §1) ; une valeur posée ici prime.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeuge (
  id                       uuid primary key default gen_random_uuid(),
  kennzeichen              text not null unique,
  typ                      public.fahrzeug_typ not null default 'auto',
  verbrauch_l_100km        numeric,
  tuev_bis                 date,
  status                   public.fahrzeug_status not null default 'verfuegbar',
  aktueller_mitarbeiter_id uuid references public.mitarbeiter (id),
  notiz                    text,
  source_key               text unique,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now(),
  created_by               uuid references public.profiles (id)
);
comment on column public.fahrzeuge.verbrauch_l_100km is
  'Nullable : repli sur app_config kraftstoff_verbrauch_<typ>_l100 (Bus programmable, §2.3).';

-- FK laissée ouverte en P1 : zuweisungen.fahrzeug_id (Kraftstoff/Fuhrpark
-- posent la voiture du Schicht). SET NULL : supprimer un véhicule ne casse
-- pas le planning.
do $$ begin
alter table public.zuweisungen
  add constraint zuweisungen_fahrzeug_fk
  foreign key (fahrzeug_id) references public.fahrzeuge (id) on delete set null;
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 4) fahrzeug_zuordnungen — historique von/bis (§2.3), maintenu par trigger :
--    tout changement d'aktueller_mitarbeiter_id clôt la période ouverte et en
--    ouvre une nouvelle. Le Fuhrpark peut aussi corriger à la main (RLS rw).
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeug_zuordnungen (
  id             uuid primary key default gen_random_uuid(),
  fahrzeug_id    uuid not null references public.fahrzeuge (id) on delete cascade,
  mitarbeiter_id uuid not null references public.mitarbeiter (id),
  von            timestamptz not null default now(),
  bis            timestamptz,
  created_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists fahrzeug_zuordnungen_fahrzeug_idx on public.fahrzeug_zuordnungen (fahrzeug_id, von desc);
create index if not exists fahrzeug_zuordnungen_ma_idx on public.fahrzeug_zuordnungen (mitarbeiter_id);

create or replace function public.fahrzeug_zuordnung_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'UPDATE'
     and new.aktueller_mitarbeiter_id is not distinct from old.aktueller_mitarbeiter_id then
    return new;
  end if;

  update public.fahrzeug_zuordnungen
    set bis = now()
    where fahrzeug_id = new.id and bis is null;

  if new.aktueller_mitarbeiter_id is not null then
    insert into public.fahrzeug_zuordnungen (fahrzeug_id, mitarbeiter_id, von, created_by)
    values (new.id, new.aktueller_mitarbeiter_id, now(), auth.uid());
  end if;

  return new;
end $$;

drop trigger if exists trg_50_zuordnung on public.fahrzeuge;
create trigger trg_50_zuordnung after insert or update on public.fahrzeuge
  for each row execute function public.fahrzeug_zuordnung_sync();

-- ---------------------------------------------------------------------------
-- 5) fahrzeug_ereignisse — documentation des événements (cahier §6 : pannes,
--    Unfälle, Wartung, TÜV) ; fahrzeug_kosten — dépenses saisies par la
--    Verwaltung (cahier §7), remontent chez le Statistiker (P7).
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeug_ereignisse (
  id           uuid primary key default gen_random_uuid(),
  fahrzeug_id  uuid not null references public.fahrzeuge (id) on delete cascade,
  typ          public.fahrzeug_ereignis_typ not null default 'sonstiges',
  beschreibung text,
  kosten       numeric(12,2),
  datum        date not null default current_date,
  datei_id     uuid references public.dateien (id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid references public.profiles (id)
);
create index if not exists fahrzeug_ereignisse_fahrzeug_idx on public.fahrzeug_ereignisse (fahrzeug_id, datum desc);

create table if not exists public.fahrzeug_kosten (
  id          uuid primary key default gen_random_uuid(),
  fahrzeug_id uuid not null references public.fahrzeuge (id) on delete cascade,
  typ         public.fahrzeug_kosten_typ not null default 'sonstiges',
  betrag      numeric(12,2) not null,
  datum       date not null default current_date,
  datei_id    uuid references public.dateien (id),   -- Beleg
  notiz       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  created_by  uuid references public.profiles (id)
);
create index if not exists fahrzeug_kosten_fahrzeug_idx on public.fahrzeug_kosten (fahrzeug_id, datum desc);

-- ---------------------------------------------------------------------------
-- 6) Triggers techniques (updated_at + audit — « qui a fait quoi », §11).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.dateien;
create trigger trg_90_updated_at before update on public.dateien
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.fahrzeuge;
create trigger trg_90_updated_at before update on public.fahrzeuge
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.fahrzeug_ereignisse;
create trigger trg_90_updated_at before update on public.fahrzeug_ereignisse
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.fahrzeug_kosten;
create trigger trg_90_updated_at before update on public.fahrzeug_kosten
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_99_audit on public.dateien;
create trigger trg_99_audit after insert or update or delete on public.dateien
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeuge;
create trigger trg_99_audit after insert or update or delete on public.fahrzeuge
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_zuordnungen;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_zuordnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_ereignisse;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_ereignisse
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_kosten;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_kosten
  for each row execute function public.audit_zeile();

-- created_by forcé pour les clients JWT (même durcissement qu'en P2).
drop trigger if exists trg_04_created_by on public.fahrzeuge;
create trigger trg_04_created_by before insert on public.fahrzeuge
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.fahrzeug_ereignisse;
create trigger trg_04_created_by before insert on public.fahrzeug_ereignisse
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.fahrzeug_kosten;
create trigger trg_04_created_by before insert on public.fahrzeug_kosten
  for each row execute function public.erzwinge_created_by();

-- ---------------------------------------------------------------------------
-- 7) RLS — deny by default, policies ciblées.
-- ---------------------------------------------------------------------------
alter table public.dateien              enable row level security;
alter table public.fahrzeuge            enable row level security;
alter table public.fahrzeug_zuordnungen enable row level security;
alter table public.fahrzeug_ereignisse  enable row level security;
alter table public.fahrzeug_kosten      enable row level security;

-- dateien : chacun voit ce qu'il a déposé ; les rôles de traitement
-- (dateien.select : kraftstoff, fuhrpark, verwaltung, direction) voient tout.
-- INSERT ouvert aux connectés (upload d'un Beleg/AU) — created_by/status
-- forcés par trg_04_basis ; aucune policy UPDATE/DELETE client (cycle de vie
-- du fichier = serveur).
drop policy if exists dateien_select on public.dateien;
create policy dateien_select on public.dateien
  for select to authenticated
  using (
    created_by = (select auth.uid())
    or (select public.authorize('dateien.select'))
  );
drop policy if exists dateien_insert on public.dateien;
create policy dateien_insert on public.dateien
  for insert to authenticated
  with check (created_by = (select auth.uid()));

-- fahrzeuge : lisibles par tout compte connecté (le MA signale quelle voiture
-- du Fuhrpark il utilise dans son Anfrage — cahier §1) ; écriture Fuhrpark.
drop policy if exists fahrzeuge_select on public.fahrzeuge;
create policy fahrzeuge_select on public.fahrzeuge
  for select to authenticated using (true);
drop policy if exists fahrzeuge_schreiben on public.fahrzeuge;
create policy fahrzeuge_schreiben on public.fahrzeuge
  for all to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

-- Historique & événements : lecture fuhrpark.select (Fuhrpark, Verwaltung,
-- direction, Statistiker, Kraftstoff) + le MA voit SES zuordnungen.
drop policy if exists fahrzeug_zuordnungen_select on public.fahrzeug_zuordnungen;
create policy fahrzeug_zuordnungen_select on public.fahrzeug_zuordnungen
  for select to authenticated
  using (
    (select public.authorize('fuhrpark.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists fahrzeug_zuordnungen_schreiben on public.fahrzeug_zuordnungen;
create policy fahrzeug_zuordnungen_schreiben on public.fahrzeug_zuordnungen
  for all to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

drop policy if exists fahrzeug_ereignisse_select on public.fahrzeug_ereignisse;
create policy fahrzeug_ereignisse_select on public.fahrzeug_ereignisse
  for select to authenticated
  using ((select public.authorize('fuhrpark.select')));
drop policy if exists fahrzeug_ereignisse_schreiben on public.fahrzeug_ereignisse;
create policy fahrzeug_ereignisse_schreiben on public.fahrzeug_ereignisse
  for all to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

-- fahrzeug_kosten : la Verwaltung saisit (cahier §7), le Fuhrpark aussi ;
-- lecture fuhrpark.select (Statistiker ro inclus).
drop policy if exists fahrzeug_kosten_select on public.fahrzeug_kosten;
create policy fahrzeug_kosten_select on public.fahrzeug_kosten
  for select to authenticated
  using ((select public.authorize('fuhrpark.select')));
drop policy if exists fahrzeug_kosten_schreiben on public.fahrzeug_kosten;
create policy fahrzeug_kosten_schreiben on public.fahrzeug_kosten
  for all to authenticated
  using ((select public.authorize('fuhrpark.kosten.write')))
  with check ((select public.authorize('fuhrpark.kosten.write')));

-- ---------------------------------------------------------------------------
-- 8) GRANTs minimaux (la RLS fait autorité).
-- ---------------------------------------------------------------------------
grant select, insert on public.dateien to authenticated;
grant select, insert, update, delete on
  public.fahrzeuge,
  public.fahrzeug_zuordnungen,
  public.fahrzeug_ereignisse,
  public.fahrzeug_kosten
to authenticated;
grant all on public.dateien, public.fahrzeuge, public.fahrzeug_zuordnungen,
             public.fahrzeug_ereignisse, public.fahrzeug_kosten to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717200001_p3_kraftstoff_tables.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717200001_p3_kraftstoff_tables.sql — P3 : tables Kraftstoff, Tankbelege
-- (+OCR), comptes Mitarbeiter, agrégat par delta
-- =============================================================================
-- PLAN-V2.md §2.3 (avec l'amendement OCR du 17.07.2026), cahier §1/§2/§15.
--
--   1. kraftstoff_anfragen : Schicht OU Besonderheit (CHECK : besonderheit ⇔
--      schicht_id null, grund obligatoire), Auto/Bus, endpunkte jsonb,
--      hin_rueck, km/betrag_vorschlag (calcul serveur), betrag_freigegeben —
--      les DEUX montants toujours stockés et visibles.
--   2. kraftstoff_umwege : adresse + grund OBLIGATOIRE (cahier §1), km.
--   3. kraftstoff_transaktionen : la somme réellement ENVOYÉE au MA
--      (anfrage_id unique — une transaction par Anfrage acceptée).
--   4. tankbelege : beleg_betrag saisi par le MA, betrag_gesendet (copie
--      technique de la transaction — une colonne générée ne peut pas
--      référencer une autre table), differenz GÉNÉRÉE = beleg_betrag −
--      betrag_gesendet (négative ⇒ réclamable au MA, cahier §15).
--      OCR (amendement) : ocr_betrag = Vorschlag lu par tesseract.js côté
--      client, JAMAIS appliqué automatiquement — le gestionnaire valide ou
--      corrige à la Prüfung (ocr_status vorschlag/uebernommen/korrigiert).
--   5. ma_konten + ma_konto_bewegungen : le saldo n'est modifié QUE par le
--      trigger sur les bewegungen (invariant §2.3) ; les bewegungen sont
--      IMMUABLES (correction = nouvelle bewegung grund='korrektur').
--   6. agg_kraftstoff : volets Baustellen vs Besonderheiten (cahier §2),
--      UPSERT par delta au passage angenommen/ausgezahlt — jamais de refresh.
--   7. RLS : le MA voit SES anfragen/transactions/belege/saldo ; kraftstoff
--      rw (via RPC) ; GF/teamleiter/statistiker/admin ro. AUCUNE policy
--      d'écriture client : toute écriture passe par les RPC (fichier
--      20260717200002) — verrouillage plus fort que colonne par colonne.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.kraftstoff_status as enum (
  'eingereicht',
  'angenommen',
  'abgelehnt',
  'ausgezahlt',
  'beleg_erhalten',
  'abgeschlossen'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.tankbeleg_status as enum (
  'fehlt',
  'eingereicht',
  'geprueft',
  'abgeschlossen'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.ocr_status as enum (
  'vorschlag',    -- lu par l'OCR, en attente de la Prüfung
  'uebernommen',  -- le gestionnaire a repris le montant OCR
  'korrigiert'    -- le gestionnaire a gardé/corrigé la saisie (OCR écarté)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.konto_bewegung_grund as enum (
  'tankbeleg_differenz',
  'aufrechnung',
  'korrektur',
  'auszahlung'
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) kraftstoff_anfragen.
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_anfragen (
  id                 uuid primary key default gen_random_uuid(),
  mitarbeiter_id     uuid not null references public.mitarbeiter (id),
  schicht_id         uuid references public.schichten (id),  -- NO ACTION : un Schicht avec Anfrage (argent) ne se supprime pas silencieusement
  besonderheit       boolean not null default false,
  besonderheit_grund text,
  fahrzeug_id        uuid references public.fahrzeuge (id) on delete set null,
  fahrzeug_typ       public.fahrzeug_typ not null default 'auto',
  start_adresse      text,
  endpunkte          jsonb not null default '[]'::jsonb,
  hin_rueck          boolean not null default true,
  km_berechnet       numeric,                    -- km TOTAUX (aller-retour + Umwege) ; null = envoi hors-ligne, calcul à la réception (§4.5)
  betrag_vorschlag   numeric(12,2),              -- calcul auto côté serveur — toujours conservé
  betrag_freigegeben numeric(12,2),              -- fixé par le gestionnaire — les deux montants restent visibles
  status             public.kraftstoff_status not null default 'eingereicht',
  bearbeiter_id      uuid references public.profiles (id),
  ablehnungsgrund    text,
  bearbeitung_notiz  text,                       -- documentation OBLIGATOIRE à l'acceptation (§11)
  datei_id           uuid references public.dateien (id),
  client_request_id  text unique,                -- idempotence de l'einreichen (outbox offline)
  -- Mémoire de ce qui a été comptabilisé dans agg_kraftstoff (delta fiable) :
  verbucht_tag           date,
  verbucht_betrag        numeric(12,2),
  verbucht_besonderheit  boolean,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  created_by         uuid references public.profiles (id),
  -- Besonderheit ⇔ hors Schicht (cahier §1), grund obligatoire si Besonderheit.
  constraint anfrage_besonderheit_kohaerenz check ((schicht_id is null) = besonderheit),
  constraint anfrage_besonderheit_grund check (
    not besonderheit or nullif(btrim(besonderheit_grund), '') is not null
  )
);
create index if not exists kraftstoff_anfragen_ma_idx on public.kraftstoff_anfragen (mitarbeiter_id, created_at desc);
create index if not exists kraftstoff_anfragen_status_idx on public.kraftstoff_anfragen (status);
create index if not exists kraftstoff_anfragen_schicht_idx on public.kraftstoff_anfragen (schicht_id);
comment on column public.kraftstoff_anfragen.km_berechnet is
  'Km totaux (hin_rueck et Umwege inclus). Null à l''envoi hors-ligne : le calcul serveur (Edge Function + geo_cache) est autoritaire à la réception.';

-- ---------------------------------------------------------------------------
-- 3) kraftstoff_umwege — chaque détour DOIT être motivé (cahier §1).
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_umwege (
  id         uuid primary key default gen_random_uuid(),
  anfrage_id uuid not null references public.kraftstoff_anfragen (id) on delete cascade,
  adresse    text not null,
  grund      text not null,
  km         numeric,
  created_at timestamptz not null default now(),
  constraint umweg_grund_nicht_leer check (nullif(btrim(grund), '') is not null)
);
create index if not exists kraftstoff_umwege_anfrage_idx on public.kraftstoff_umwege (anfrage_id);

-- ---------------------------------------------------------------------------
-- 4) kraftstoff_transaktionen — la somme réellement envoyée (après
--    Aufrechnung éventuelle). konversation_id : FK posée en P6 (chat live
--    demandeur ↔ gestionnaire sur la transaction, cahier §15).
-- ---------------------------------------------------------------------------
create table if not exists public.kraftstoff_transaktionen (
  id              uuid primary key default gen_random_uuid(),
  anfrage_id      uuid not null unique references public.kraftstoff_anfragen (id) on delete cascade,
  betrag          numeric(12,2) not null,
  gesendet_am     timestamptz not null default now(),
  gesendet_von    uuid references public.profiles (id),
  konversation_id uuid,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 5) tankbelege — un Beleg par transaction (cahier §15). betrag_gesendet est
--    la copie technique de transaktionen.betrag (les colonnes générées ne
--    peuvent pas référencer une autre table). SENS de la différence :
--    differenz = beleg_betrag − betrag_gesendet → NÉGATIVE quand le Beleg est
--    inférieur au montant envoyé = montant réclamable au MA (porté au saldo).
-- ---------------------------------------------------------------------------
create table if not exists public.tankbelege (
  id                 uuid primary key default gen_random_uuid(),
  transaktion_id     uuid not null unique references public.kraftstoff_transaktionen (id) on delete cascade,
  datei_id           uuid references public.dateien (id),
  beleg_betrag       numeric(12,2),
  betrag_gesendet    numeric(12,2) not null,
  ocr_betrag         numeric(12,2),
  ocr_status         public.ocr_status,
  differenz          numeric(12,2) generated always as (beleg_betrag - betrag_gesendet) stored,
  status             public.tankbeleg_status not null default 'fehlt',
  erinnerungs_stufe  int not null default 0,
  verbucht_differenz numeric(12,2) not null default 0,  -- part déjà portée au saldo (technique)
  geprueft_von       uuid references public.profiles (id),
  geprueft_am        timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists tankbelege_status_idx on public.tankbelege (status);
comment on column public.tankbelege.ocr_betrag is
  'Montant lu par l''OCR (tesseract.js côté client) — un VORSCHLAG, jamais appliqué automatiquement : le gestionnaire valide ou corrige à la Prüfung (§2.3, amendement 17.07.2026).';
comment on column public.tankbelege.differenz is
  'beleg_betrag − betrag_gesendet : négative ⇒ le MA a reçu plus que le Beleg — différence réclamable, portée au saldo (cahier §15).';

-- ---------------------------------------------------------------------------
-- 6) ma_konten + ma_konto_bewegungen. INVARIANT : le saldo n'est modifié QUE
--    par le trigger sur les bewegungen — toute écriture directe du saldo est
--    refusée, y compris côté serveur (le GUC josan.intern n'est posé que par
--    le trigger lui-même).
-- ---------------------------------------------------------------------------
create table if not exists public.ma_konten (
  id                        uuid primary key default gen_random_uuid(),
  mitarbeiter_id            uuid not null unique references public.mitarbeiter (id) on delete cascade,
  saldo                     numeric(12,2) not null default 0,
  aufrechnung_freigeschaltet boolean not null default false,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);
comment on column public.ma_konten.saldo is
  'Modifié EXCLUSIVEMENT par trigger sur ma_konto_bewegungen (invariant §2.3). Négatif = le MA doit de l''argent (différence Tankbeleg).';

create table if not exists public.ma_konto_bewegungen (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id),
  betrag         numeric(12,2) not null,       -- signé : négatif = dette du MA
  grund          public.konto_bewegung_grund not null,
  ref_tabelle    text,
  ref_id         uuid,
  notiz          text,
  created_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  constraint bewegung_nicht_null check (betrag <> 0)
);
create index if not exists ma_konto_bewegungen_ma_idx on public.ma_konto_bewegungen (mitarbeiter_id, created_at desc);

-- Garde : personne ne pose un saldo à la main (insert saldo ≠ 0 ou update du
-- saldo hors trigger → refus).
create or replace function public.ma_konto_schutz()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if coalesce(current_setting('josan.intern', true), '') = 'on' then
    return new;
  end if;
  if tg_op = 'INSERT' then
    if coalesce(new.saldo, 0) <> 0 then
      raise exception 'Saldo wird ausschließlich über ma_konto_bewegungen geführt'
        using errcode = '42501';
    end if;
  elsif new.saldo is distinct from old.saldo then
    raise exception 'Saldo wird ausschließlich über ma_konto_bewegungen geführt'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_00_saldo_schutz on public.ma_konten;
create trigger trg_00_saldo_schutz before insert or update on public.ma_konten
  for each row execute function public.ma_konto_schutz();

-- Application d'une bewegung au saldo (crée le compte au besoin).
create or replace function public.ma_konto_bewegung_anwenden()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  perform set_config('josan.intern', 'on', true);
  insert into public.ma_konten as k (mitarbeiter_id, saldo)
  values (new.mitarbeiter_id, new.betrag)
  on conflict (mitarbeiter_id) do update
    set saldo = k.saldo + excluded.saldo,
        updated_at = now();
  perform set_config('josan.intern', '', true);
  return new;
end $$;

drop trigger if exists trg_50_saldo on public.ma_konto_bewegungen;
create trigger trg_50_saldo after insert on public.ma_konto_bewegungen
  for each row execute function public.ma_konto_bewegung_anwenden();

-- Les bewegungen sont IMMUABLES : une correction est une NOUVELLE bewegung
-- (grund='korrektur') — le saldo reste la somme exacte des bewegungen.
create or replace function public.ma_konto_bewegung_unveraenderlich()
returns trigger
language plpgsql
as $$
begin
  raise exception 'ma_konto_bewegungen sind unveränderlich — Korrektur = neue Bewegung (grund=korrektur)'
    using errcode = '42501';
end $$;

drop trigger if exists trg_00_unveraenderlich on public.ma_konto_bewegungen;
create trigger trg_00_unveraenderlich before update or delete on public.ma_konto_bewegungen
  for each row execute function public.ma_konto_bewegung_unveraenderlich();

-- ---------------------------------------------------------------------------
-- 7) agg_kraftstoff — volets Baustellen vs Besonderheiten (cahier §2),
--    UPSERT par delta. Aucun accès client direct (§3.4) : lecture via les
--    vues stats_* (P7). tag = datum du Schicht, sinon date de la demande.
-- ---------------------------------------------------------------------------
create table if not exists public.agg_kraftstoff (
  tag                  date primary key,
  baustellen_kosten    numeric(12,2) not null default 0,
  besonderheiten_kosten numeric(12,2) not null default 0,
  updated_at           timestamptz not null default now()
);

create or replace function public.agg_kraftstoff_delta(
  p_tag            date,
  p_baustellen     numeric,
  p_besonderheiten numeric
) returns void
language sql
security definer set search_path = public, pg_temp
as $$
  insert into public.agg_kraftstoff as a (tag, baustellen_kosten, besonderheiten_kosten)
  values (p_tag, coalesce(p_baustellen, 0), coalesce(p_besonderheiten, 0))
  on conflict (tag) do update
    set baustellen_kosten     = a.baustellen_kosten     + excluded.baustellen_kosten,
        besonderheiten_kosten = a.besonderheiten_kosten + excluded.besonderheiten_kosten,
        updated_at = now();
$$;

revoke execute on function public.agg_kraftstoff_delta(date, numeric, numeric) from public;
grant execute on function public.agg_kraftstoff_delta(date, numeric, numeric) to service_role;

-- Une Anfrage « compte » dès qu'elle est acceptée (angenommen et tous les
-- statuts en aval) avec un montant freigegeben. Comme pour agg_ma_stunden :
-- verbucht_* mémorise ce qui a été compté, le retrait utilise ces valeurs.
create or replace function public.kraftstoff_anfrage_verbuchung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_zaehlt boolean;
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_tag is not null then
      perform public.agg_kraftstoff_delta(
        old.verbucht_tag,
        case when old.verbucht_besonderheit then 0 else -old.verbucht_betrag end,
        case when old.verbucht_besonderheit then -old.verbucht_betrag else 0 end
      );
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    -- La comptabilisation appartient exclusivement à ce trigger.
    new.verbucht_tag := null;
    new.verbucht_betrag := null;
    new.verbucht_besonderheit := null;
  end if;

  v_zaehlt := new.status in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')
          and new.betrag_freigegeben is not null;

  if new.schicht_id is not null then
    select datum into v_tag from public.schichten where id = new.schicht_id;
  end if;
  v_tag := coalesce(v_tag, coalesce(new.created_at, now())::date);

  -- a) Retirer l'ancienne comptabilisation si l'Anfrage cesse de compter ou
  --    si montant / jour / volet a changé.
  if tg_op = 'UPDATE' and old.verbucht_tag is not null
     and (not v_zaehlt
          or old.verbucht_betrag is distinct from new.betrag_freigegeben
          or old.verbucht_tag is distinct from v_tag
          or old.verbucht_besonderheit is distinct from new.besonderheit) then
    perform public.agg_kraftstoff_delta(
      old.verbucht_tag,
      case when old.verbucht_besonderheit then 0 else -old.verbucht_betrag end,
      case when old.verbucht_besonderheit then -old.verbucht_betrag else 0 end
    );
    new.verbucht_tag := null;
    new.verbucht_betrag := null;
    new.verbucht_besonderheit := null;
  end if;

  -- b) Comptabiliser l'Anfrage qui entre dans le décompte.
  if v_zaehlt and new.verbucht_tag is null then
    new.verbucht_tag := v_tag;
    new.verbucht_betrag := new.betrag_freigegeben;
    new.verbucht_besonderheit := new.besonderheit;
    perform public.agg_kraftstoff_delta(
      v_tag,
      case when new.besonderheit then 0 else new.betrag_freigegeben end,
      case when new.besonderheit then new.betrag_freigegeben else 0 end
    );
  end if;

  return new;
end $$;

drop trigger if exists trg_20_verbuchung on public.kraftstoff_anfragen;
create trigger trg_20_verbuchung before insert or update or delete on public.kraftstoff_anfragen
  for each row execute function public.kraftstoff_anfrage_verbuchung();

-- ---------------------------------------------------------------------------
-- 8) Synchronisation erinnerungs_stufe : le scan P2 (erinnerungen_verarbeiten)
--    fait monter la stufe de la relance tankbeleg → reflétée sur le Beleg
--    (file « Belege fehlend » du gestionnaire). Rappels SANS blocage : aucune
--    contrainte n'empêche une nouvelle Anfrage tant qu'un Beleg manque.
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_stufe_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.typ = 'tankbeleg' and new.ref_tabelle = 'tankbelege'
     and new.stufe is distinct from old.stufe then
    update public.tankbelege set erinnerungs_stufe = new.stufe where id = new.ref_id;
  end if;
  return new;
end $$;

drop trigger if exists trg_50_tankbeleg_stufe on public.erinnerungen;
create trigger trg_50_tankbeleg_stufe after update on public.erinnerungen
  for each row execute function public.tankbeleg_stufe_sync();

-- ---------------------------------------------------------------------------
-- 9) Triggers techniques (updated_at + audit).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.kraftstoff_anfragen;
create trigger trg_90_updated_at before update on public.kraftstoff_anfragen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kraftstoff_transaktionen;
create trigger trg_90_updated_at before update on public.kraftstoff_transaktionen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.tankbelege;
create trigger trg_90_updated_at before update on public.tankbelege
  for each row execute function public.setze_updated_at();
-- ma_konten.updated_at est posé par le trigger de saldo lui-même.

drop trigger if exists trg_99_audit on public.kraftstoff_anfragen;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_anfragen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kraftstoff_umwege;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_umwege
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kraftstoff_transaktionen;
create trigger trg_99_audit after insert or update or delete on public.kraftstoff_transaktionen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.tankbelege;
create trigger trg_99_audit after insert or update or delete on public.tankbelege
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ma_konto_bewegungen;
create trigger trg_99_audit after insert or update or delete on public.ma_konto_bewegungen
  for each row execute function public.audit_zeile();
-- Pas d'audit sur ma_konten (dérivée des bewegungen) ni agg_kraftstoff (agrégat).

-- ---------------------------------------------------------------------------
-- 10) Helpers de lignes « propres » (comme en P1).
-- ---------------------------------------------------------------------------
create or replace function public.ist_eigene_kraftstoff_anfrage(p_anfrage uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.kraftstoff_anfragen a
    where a.id = p_anfrage
      and a.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

create or replace function public.ist_eigene_kraftstoff_transaktion(p_transaktion uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1
    from public.kraftstoff_transaktionen t
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where t.id = p_transaktion
      and a.mitarbeiter_id = public.eigene_mitarbeiter_id()
  )
$$;

grant execute on function public.ist_eigene_kraftstoff_anfrage(uuid) to authenticated, service_role;
grant execute on function public.ist_eigene_kraftstoff_transaktion(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 11) RLS — le MA voit SES lignes ; kraftstoff.select = kraftstoff (rw via
--     RPC) + GF/teamleiter/statistiker/admin (ro, montants überwacht §15).
--     AUCUNE policy d'écriture client ni GRANT d'écriture : toute écriture
--     passe par les RPC security definer — colonnes techniques incluses.
-- ---------------------------------------------------------------------------
alter table public.kraftstoff_anfragen     enable row level security;
alter table public.kraftstoff_umwege       enable row level security;
alter table public.kraftstoff_transaktionen enable row level security;
alter table public.tankbelege              enable row level security;
alter table public.ma_konten               enable row level security;
alter table public.ma_konto_bewegungen     enable row level security;
alter table public.agg_kraftstoff          enable row level security;

drop policy if exists kraftstoff_anfragen_select on public.kraftstoff_anfragen;
create policy kraftstoff_anfragen_select on public.kraftstoff_anfragen
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

drop policy if exists kraftstoff_umwege_select on public.kraftstoff_umwege;
create policy kraftstoff_umwege_select on public.kraftstoff_umwege
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or public.ist_eigene_kraftstoff_anfrage(anfrage_id)
  );

drop policy if exists kraftstoff_transaktionen_select on public.kraftstoff_transaktionen;
create policy kraftstoff_transaktionen_select on public.kraftstoff_transaktionen
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or public.ist_eigene_kraftstoff_anfrage(anfrage_id)
  );

drop policy if exists tankbelege_select on public.tankbelege;
create policy tankbelege_select on public.tankbelege
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or public.ist_eigene_kraftstoff_transaktion(transaktion_id)
  );

drop policy if exists ma_konten_select on public.ma_konten;
create policy ma_konten_select on public.ma_konten
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

drop policy if exists ma_konto_bewegungen_select on public.ma_konto_bewegungen;
create policy ma_konto_bewegungen_select on public.ma_konto_bewegungen
  for select to authenticated
  using (
    (select public.authorize('kraftstoff.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- agg_kraftstoff : AUCUNE policy (§3.4 — lecture via vues stats en P7).

-- ---------------------------------------------------------------------------
-- 12) GRANTs : SELECT seulement — l'absence de GRANT d'écriture rend toute
--     écriture client impossible même si une policy était ajoutée par erreur.
-- ---------------------------------------------------------------------------
grant select on
  public.kraftstoff_anfragen,
  public.kraftstoff_umwege,
  public.kraftstoff_transaktionen,
  public.tankbelege,
  public.ma_konten,
  public.ma_konto_bewegungen
to authenticated;

grant all on public.kraftstoff_anfragen, public.kraftstoff_umwege,
             public.kraftstoff_transaktionen, public.tankbelege,
             public.ma_konten, public.ma_konto_bewegungen,
             public.agg_kraftstoff to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717200002_p3_kraftstoff_rpcs.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717200002_p3_kraftstoff_rpcs.sql — P3 : RPC idempotents Kraftstoff
-- =============================================================================
-- PLAN-V2.md §1.1 (toute écriture métier = RPC security definer, idempotence
-- par client_request_id, event_log dans la même transaction), §2.3, §5 et
-- cahier §1/§2/§15 :
--   - kraftstoff_anfrage_einreichen(payload, request_id) — le MA soumet ;
--     km/betrag_vorschlag calculés CÔTÉ SERVEUR (consommation du véhicule ou
--     app_config Auto/Bus, prix au litre) ; hors-ligne : sans km → sans
--     Vorschlag, « estimation calculée à la réception » (§4.5).
--   - anfrage_annehmen(id, betrag_freigegeben, notiz, request_id) — notiz de
--     documentation OBLIGATOIRE ; Aufrechnung du saldo négatif si
--     freigeschaltet ; crée transaction + tankbeleg 'fehlt' + erinnerung
--     tankbeleg (délai app_config tankbeleg_erinnerung_tage, rappels SANS
--     blocage) ; notifications MA + montants überwacht (GF/TL/Statistiker).
--   - anfrage_ablehnen(id, grund, request_id) — motif obligatoire.
--   - tankbeleg_einreichen(transaktion_id, datei_id, beleg_betrag,
--     ocr_betrag, request_id) — la saisie du MA fait foi (l'OCR n'est qu'un
--     Vorschlag) ; beleg < envoyé → bewegung négative sur le saldo +
--     notification MA.
--   - tankbeleg_pruefen(id, betrag_final, ocr_uebernommen, request_id) — le
--     gestionnaire valide ou corrige ; l'OCR n'est JAMAIS appliqué seul ;
--     écart rebooké par bewegung 'korrektur'.
--   - aufrechnung_freischalten(mitarbeiter_id, an_aus, request_id).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) kraftstoff_anfrage_einreichen — payload jsonb :
--    { schicht_id?, besonderheit_grund?, fahrzeug_id?, fahrzeug_typ?,
--      start_adresse?, endpunkte?: [adresse…], hin_rueck?: bool,
--      km_einfach?: numeric (trajet simple — le serveur double si hin_rueck
--      et ajoute les Umwege), km_berechnet?: numeric (km TOTAUX déjà
--      calculés), umwege?: [{adresse, grund, km?}], datei_id? }
-- ---------------------------------------------------------------------------
create or replace function public.kraftstoff_anfrage_einreichen(
  p_payload    jsonb,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ma          uuid := public.eigene_mitarbeiter_id();
  v_schicht     uuid := nullif(p_payload ->> 'schicht_id', '')::uuid;
  v_besonderheit boolean;
  v_grund       text := nullif(btrim(coalesce(p_payload ->> 'besonderheit_grund', '')), '');
  v_fahrzeug    uuid := nullif(p_payload ->> 'fahrzeug_id', '')::uuid;
  v_typ         public.fahrzeug_typ;
  v_hin_rueck   boolean := coalesce((p_payload ->> 'hin_rueck')::boolean, true);
  v_km          numeric := (p_payload ->> 'km_berechnet')::numeric;
  v_km_einfach  numeric := (p_payload ->> 'km_einfach')::numeric;
  v_umweg       jsonb;
  v_umweg_km    numeric := 0;
  v_verbrauch   numeric;
  v_preis       numeric;
  v_betrag      numeric(12,2);
  v_id          uuid;
  v_ev          bigint;
  v_ma_name     text;
begin
  if v_ma is null then
    raise exception 'Kein Mitarbeiter-Profil für diesen Account' using errcode = '42501';
  end if;

  v_besonderheit := v_schicht is null;
  if v_besonderheit and v_grund is null then
    raise exception 'Besonderheit: ein Grund ist Pflicht, wenn keine Schicht gewählt ist';
  end if;

  if v_schicht is not null and not exists (
    select 1 from public.zuweisungen z
    where z.schicht_id = v_schicht and z.mitarbeiter_id = v_ma
  ) then
    raise exception 'Für diese Schicht nicht eingeplant — Anfrage nicht möglich';
  end if;

  -- Typ du véhicule : payload explicite > fiche du véhicule > auto.
  if nullif(p_payload ->> 'fahrzeug_typ', '') is not null then
    v_typ := (p_payload ->> 'fahrzeug_typ')::public.fahrzeug_typ;
  else
    select typ into v_typ from public.fahrzeuge where id = v_fahrzeug;
    v_typ := coalesce(v_typ, 'auto');
  end if;

  -- Gate d'idempotence (rejeu de l'outbox offline → rien de ré-appliqué).
  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.kraftstoff_anfrage_einreichen', 'kraftstoff_anfragen', null,
      jsonb_build_object('mitarbeiter_id', v_ma, 'schicht_id', v_schicht,
                         'besonderheit', v_besonderheit, 'request_id', p_request_id),
      'rpc:kraftstoff_anfrage_einreichen:' || p_request_id
    );
    if v_ev is null then
      select id into v_id from public.kraftstoff_anfragen where client_request_id = p_request_id;
      return jsonb_build_object('bereits_verarbeitet', true, 'anfrage_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.kraftstoff_anfrage_einreichen', 'kraftstoff_anfragen', null,
      jsonb_build_object('mitarbeiter_id', v_ma, 'schicht_id', v_schicht, 'besonderheit', v_besonderheit)
    );
  end if;

  -- Umwege : grund obligatoire (cahier §1), km additionnés au trajet.
  for v_umweg in
    select * from jsonb_array_elements(coalesce(p_payload -> 'umwege', '[]'::jsonb))
  loop
    if nullif(btrim(coalesce(v_umweg ->> 'grund', '')), '') is null then
      raise exception 'Jeder Umweg braucht einen Grund';
    end if;
    v_umweg_km := v_umweg_km + coalesce((v_umweg ->> 'km')::numeric, 0);
  end loop;

  -- Km totaux + Vorschlag — calcul AUTORITAIRE côté serveur. Sans km (envoi
  -- hors-ligne) : pas de Vorschlag, l'Edge Function géocodage le posera.
  if v_km is null and v_km_einfach is not null then
    v_km := v_km_einfach * (case when v_hin_rueck then 2 else 1 end) + v_umweg_km;
  end if;
  if v_km is not null then
    select verbrauch_l_100km into v_verbrauch from public.fahrzeuge where id = v_fahrzeug;
    if v_verbrauch is null then
      select (value #>> '{}')::numeric into v_verbrauch
        from public.app_config where key = 'kraftstoff_verbrauch_' || v_typ::text || '_l100';
    end if;
    v_verbrauch := coalesce(v_verbrauch, case when v_typ = 'bus' then 12 else 8 end);
    select (value #>> '{}')::numeric into v_preis
      from public.app_config where key = 'kraftstoff_preis_eur_l';
    v_preis := coalesce(v_preis, 2);
    v_betrag := round(v_km * v_verbrauch / 100 * v_preis, 2);
  end if;

  insert into public.kraftstoff_anfragen (
    mitarbeiter_id, schicht_id, besonderheit, besonderheit_grund,
    fahrzeug_id, fahrzeug_typ, start_adresse, endpunkte, hin_rueck,
    km_berechnet, betrag_vorschlag, datei_id, client_request_id, created_by
  ) values (
    v_ma, v_schicht, v_besonderheit, v_grund,
    v_fahrzeug, v_typ, p_payload ->> 'start_adresse',
    coalesce(p_payload -> 'endpunkte', '[]'::jsonb), v_hin_rueck,
    v_km, v_betrag, nullif(p_payload ->> 'datei_id', '')::uuid, p_request_id, auth.uid()
  ) returning id into v_id;

  insert into public.kraftstoff_umwege (anfrage_id, adresse, grund, km)
  select v_id, u ->> 'adresse', u ->> 'grund', (u ->> 'km')::numeric
  from jsonb_array_elements(coalesce(p_payload -> 'umwege', '[]'::jsonb)) as u;

  -- Notification au rôle kraftstoff (§5 : anfrage eingereicht → gestionnaire).
  select m.name into v_ma_name from public.mitarbeiter m where m.id = v_ma;
  perform public.benachrichtige_rolle(
    'kraftstoff', 'kraftstoff_anfrage_eingereicht', 'wichtig',
    format('Kraftstoff-Anfrage von %s', coalesce(v_ma_name, 'Mitarbeiter')),
    case when v_besonderheit then format('Besonderheit: %s', v_grund)
         else 'Anfrage zu einer Schicht' end
      || case when v_betrag is not null then format(' — Vorschlag %s €', v_betrag)
              else ' — Berechnung folgt (offline eingereicht)' end,
    'kraftstoff_anfragen', v_id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'anfrage_id', v_id,
    'besonderheit', v_besonderheit,
    'km_berechnet', v_km,
    'betrag_vorschlag', v_betrag
  );
end $$;

grant execute on function public.kraftstoff_anfrage_einreichen(jsonb, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) anfrage_annehmen — accepte, fixe le montant, crée transaction + Beleg
--    'fehlt' + erinnerung, applique l'Aufrechnung si freigeschaltet.
-- ---------------------------------------------------------------------------
create or replace function public.anfrage_annehmen(
  p_anfrage_id         uuid,
  p_betrag_freigegeben numeric,
  p_notiz              text,
  p_request_id         text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  a record;
  k record;
  v_ev          bigint;
  v_aufrechnung numeric(12,2) := 0;
  v_auszahlung  numeric(12,2);
  v_tx          uuid;
  v_beleg       uuid;
  v_tage        numeric;
  v_profil      uuid;
  v_ma_name     text;
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_notiz, '')), '') is null then
    raise exception 'Bearbeitungs-Notiz ist Pflicht (Dokumentation der Annahme)';
  end if;
  if p_betrag_freigegeben is null or p_betrag_freigegeben < 0 then
    raise exception 'Freigegebener Betrag fehlt oder ist negativ';
  end if;

  select * into a from public.kraftstoff_anfragen where id = p_anfrage_id for update;
  if not found then
    raise exception 'Anfrage % nicht gefunden', p_anfrage_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.anfrage_annehmen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('betrag_freigegeben', p_betrag_freigegeben, 'request_id', p_request_id),
      'rpc:anfrage_annehmen:' || p_request_id
    );
    if v_ev is null then
      select id into v_tx from public.kraftstoff_transaktionen where anfrage_id = p_anfrage_id;
      return jsonb_build_object('bereits_verarbeitet', true, 'anfrage_id', p_anfrage_id,
                                'transaktion_id', v_tx, 'status', a.status);
    end if;
  else
    perform public.log_event(
      'rpc.anfrage_annehmen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('betrag_freigegeben', p_betrag_freigegeben)
    );
  end if;

  if a.status <> 'eingereicht' then
    raise exception 'Anfrage bereits bearbeitet (Status %)', a.status;
  end if;

  -- Aufrechnung (cahier §15) : saldo négatif défalqué de la prochaine demande
  -- UNIQUEMENT si le gestionnaire l'a freigeschaltet.
  select * into k from public.ma_konten where mitarbeiter_id = a.mitarbeiter_id for update;
  if found and k.aufrechnung_freigeschaltet and k.saldo < 0 then
    v_aufrechnung := least(p_betrag_freigegeben, -k.saldo);
  end if;
  v_auszahlung := round(p_betrag_freigegeben - v_aufrechnung, 2);

  -- Statut + montant (les DEUX montants restent stockés). L'agrégat
  -- Baustellen/Besonderheiten est mis à jour par trg_20_verbuchung avec le
  -- betrag_freigegeben (le coût du trajet, indépendant de l'Aufrechnung).
  update public.kraftstoff_anfragen
    set status = 'angenommen',
        betrag_freigegeben = round(p_betrag_freigegeben, 2),
        bearbeiter_id = auth.uid(),
        bearbeitung_notiz = p_notiz
    where id = p_anfrage_id;

  insert into public.kraftstoff_transaktionen (anfrage_id, betrag, gesendet_von)
  values (p_anfrage_id, v_auszahlung, auth.uid())
  returning id into v_tx;

  if v_aufrechnung > 0 then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (a.mitarbeiter_id, v_aufrechnung, 'aufrechnung', 'kraftstoff_transaktionen', v_tx, auth.uid());
  end if;

  -- Le Beleg attendu (un par transaction, cahier §15) + relance SANS blocage.
  insert into public.tankbelege (transaktion_id, betrag_gesendet, status)
  values (v_tx, v_auszahlung, 'fehlt')
  returning id into v_beleg;

  select (value #>> '{}')::numeric into v_tage
    from public.app_config where key = 'tankbeleg_erinnerung_tage';
  select p.id into v_profil
    from public.profiles p
    where p.mitarbeiter_uuid = a.mitarbeiter_id and p.aktiv
    order by p.created_at limit 1;
  insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
  values ('tankbeleg', 'tankbelege', v_beleg, v_profil,
          now() + make_interval(days => coalesce(v_tage, 14)::int), 1, 'kraftstoff');

  -- Notifications : MA (montant freigegeben) + montants überwacht (§15 :
  -- GF, Teamleiter, Statistiker — info à chaque Freigabe).
  perform public.benachrichtige_mitarbeiter(
    a.mitarbeiter_id, 'kraftstoff_anfrage_angenommen', 'wichtig',
    format('Kraftstoff freigegeben: %s €', round(p_betrag_freigegeben, 2)),
    format('Gesendet: %s €.', v_auszahlung)
      || case when v_aufrechnung > 0
              then format(' Aufrechnung offener Differenzen: %s €.', v_aufrechnung) else '' end
      || ' Bitte Tankbeleg einreichen.',
    'kraftstoff_anfragen', p_anfrage_id
  );
  perform public.benachrichtige_rolle(
    'geschaeftsfuehrung', 'kraftstoff_freigabe', 'info',
    format('Kraftstoff-Freigabe: %s €', round(p_betrag_freigegeben, 2)),
    format('Vorschlag %s € → freigegeben %s €.', coalesce(a.betrag_vorschlag::text, '—'), round(p_betrag_freigegeben, 2)),
    'kraftstoff_anfragen', p_anfrage_id
  );
  perform public.benachrichtige_rolle(
    'teamleiter', 'kraftstoff_freigabe', 'info',
    format('Kraftstoff-Freigabe: %s €', round(p_betrag_freigegeben, 2)),
    format('Vorschlag %s € → freigegeben %s €.', coalesce(a.betrag_vorschlag::text, '—'), round(p_betrag_freigegeben, 2)),
    'kraftstoff_anfragen', p_anfrage_id
  );
  perform public.benachrichtige_rolle(
    'statistiker', 'kraftstoff_freigabe', 'info',
    format('Kraftstoff-Freigabe: %s €', round(p_betrag_freigegeben, 2)),
    format('Vorschlag %s € → freigegeben %s €.', coalesce(a.betrag_vorschlag::text, '—'), round(p_betrag_freigegeben, 2)),
    'kraftstoff_anfragen', p_anfrage_id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'anfrage_id', p_anfrage_id,
    'transaktion_id', v_tx,
    'tankbeleg_id', v_beleg,
    'betrag_freigegeben', round(p_betrag_freigegeben, 2),
    'auszahlung', v_auszahlung,
    'aufrechnung', v_aufrechnung
  );
end $$;

grant execute on function public.anfrage_annehmen(uuid, numeric, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) anfrage_ablehnen — motif obligatoire, notification MA.
-- ---------------------------------------------------------------------------
create or replace function public.anfrage_ablehnen(
  p_anfrage_id uuid,
  p_grund      text,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  a record;
  v_ev bigint;
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;
  if nullif(btrim(coalesce(p_grund, '')), '') is null then
    raise exception 'Ablehnungsgrund ist Pflicht';
  end if;

  select * into a from public.kraftstoff_anfragen where id = p_anfrage_id for update;
  if not found then
    raise exception 'Anfrage % nicht gefunden', p_anfrage_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.anfrage_ablehnen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('grund', p_grund, 'request_id', p_request_id),
      'rpc:anfrage_ablehnen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'anfrage_id', p_anfrage_id, 'status', a.status);
    end if;
  else
    perform public.log_event(
      'rpc.anfrage_ablehnen', 'kraftstoff_anfragen', p_anfrage_id,
      jsonb_build_object('grund', p_grund)
    );
  end if;

  if a.status <> 'eingereicht' then
    raise exception 'Anfrage bereits bearbeitet (Status %)', a.status;
  end if;

  update public.kraftstoff_anfragen
    set status = 'abgelehnt',
        ablehnungsgrund = p_grund,
        bearbeiter_id = auth.uid()
    where id = p_anfrage_id;

  perform public.benachrichtige_mitarbeiter(
    a.mitarbeiter_id, 'kraftstoff_anfrage_abgelehnt', 'wichtig',
    'Kraftstoff-Anfrage abgelehnt',
    format('Grund: %s', p_grund),
    'kraftstoff_anfragen', p_anfrage_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'anfrage_id', p_anfrage_id, 'status', 'abgelehnt');
end $$;

grant execute on function public.anfrage_ablehnen(uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) tankbeleg_einreichen — le MA (propriétaire) dépose son Beleg. La saisie
--    du MA fait foi ; l'OCR n'est stocké que comme Vorschlag. Beleg < envoyé
--    → bewegung négative (dette) + notification MA (§15, §5).
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_einreichen(
  p_transaktion_id uuid,
  p_datei_id       uuid,
  p_beleg_betrag   numeric,
  p_ocr_betrag     numeric default null,
  p_request_id     text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  b record;
  v_ma   uuid := public.eigene_mitarbeiter_id();
  v_ev   bigint;
  v_diff numeric(12,2);
  v_neg  numeric(12,2);
begin
  if p_beleg_betrag is null or p_beleg_betrag < 0 then
    raise exception 'Beleg-Betrag fehlt oder ist negativ';
  end if;

  select tb.*, a.mitarbeiter_id, a.id as anfrage_id
    into b
    from public.tankbelege tb
    join public.kraftstoff_transaktionen t on t.id = tb.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where tb.transaktion_id = p_transaktion_id
    for update of tb;
  if not found then
    raise exception 'Kein Tankbeleg zu Transaktion %', p_transaktion_id;
  end if;

  -- Propriétaire (le MA de l'Anfrage) ou gestionnaire ; le serveur (jwt null)
  -- passe (rejeu de migration §6).
  if public.jwt_rolle() is not null
     and b.mitarbeiter_id is distinct from v_ma
     and not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Tankbeleg gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag, 'request_id', p_request_id),
      'rpc:tankbeleg_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', b.id, 'status', b.status);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_einreichen', 'tankbelege', b.id,
      jsonb_build_object('beleg_betrag', p_beleg_betrag, 'ocr_betrag', p_ocr_betrag)
    );
  end if;

  if b.status <> 'fehlt' then
    raise exception 'Tankbeleg bereits eingereicht (Status %)', b.status;
  end if;

  v_diff := round(p_beleg_betrag - b.betrag_gesendet, 2);
  v_neg  := least(v_diff, 0);

  update public.tankbelege
    set datei_id = p_datei_id,
        beleg_betrag = round(p_beleg_betrag, 2),   -- la saisie du MA — l'OCR ne s'applique JAMAIS seul
        ocr_betrag = p_ocr_betrag,
        ocr_status = case when p_ocr_betrag is not null then 'vorschlag'::public.ocr_status end,
        status = 'eingereicht',
        verbucht_differenz = v_neg
    where id = b.id;

  -- Beleg < envoyé : la différence est portée au compte du MA (dette).
  if v_neg < 0 then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (b.mitarbeiter_id, v_neg, 'tankbeleg_differenz', 'tankbelege', b.id, auth.uid());
    perform public.benachrichtige_mitarbeiter(
      b.mitarbeiter_id, 'tankbeleg_differenz', 'wichtig',
      format('Tankbeleg-Differenz: %s €', v_neg),
      format('Beleg %s € < gesendet %s € — die Differenz wird Ihrem Konto belastet.',
             round(p_beleg_betrag, 2), b.betrag_gesendet),
      'tankbelege', b.id
    );
  end if;

  update public.kraftstoff_anfragen set status = 'beleg_erhalten' where id = b.anfrage_id;

  -- Relance terminée (le Beleg est là) ; la Prüfung reste à faire.
  update public.erinnerungen set aktiv = false
    where typ = 'tankbeleg' and ref_tabelle = 'tankbelege' and ref_id = b.id and aktiv;

  perform public.benachrichtige_rolle(
    'kraftstoff', 'tankbeleg_eingereicht', 'info',
    'Tankbeleg eingereicht — bitte prüfen',
    format('Beleg %s € (gesendet %s €)%s.', round(p_beleg_betrag, 2), b.betrag_gesendet,
           case when p_ocr_betrag is not null then format(' — OCR-Vorschlag %s €', p_ocr_betrag) else '' end),
    'tankbelege', b.id
  );

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'tankbeleg_id', b.id,
    'differenz', v_diff,
    'saldo_belastung', v_neg
  );
end $$;

grant execute on function public.tankbeleg_einreichen(uuid, uuid, numeric, numeric, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) tankbeleg_pruefen — le gestionnaire valide ou corrige. L'OCR n'est
--    repris QUE si p_ocr_uebernommen (jamais automatiquement) ; sans
--    correction explicite, la saisie du MA reste. Tout écart avec la
--    différence déjà portée au saldo est rebooké (bewegung 'korrektur').
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_pruefen(
  p_tankbeleg_id    uuid,
  p_betrag_final    numeric default null,
  p_ocr_uebernommen boolean default false,
  p_request_id      text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  b record;
  v_ev    bigint;
  v_final numeric(12,2);
  v_neu   numeric(12,2);
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;

  select tb.*, a.mitarbeiter_id, a.id as anfrage_id
    into b
    from public.tankbelege tb
    join public.kraftstoff_transaktionen t on t.id = tb.transaktion_id
    join public.kraftstoff_anfragen a on a.id = t.anfrage_id
    where tb.id = p_tankbeleg_id
    for update of tb;
  if not found then
    raise exception 'Tankbeleg % nicht gefunden', p_tankbeleg_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.tankbeleg_pruefen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('betrag_final', p_betrag_final, 'ocr_uebernommen', p_ocr_uebernommen,
                         'request_id', p_request_id),
      'rpc:tankbeleg_pruefen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', p_tankbeleg_id, 'status', b.status);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_pruefen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('betrag_final', p_betrag_final, 'ocr_uebernommen', p_ocr_uebernommen)
    );
  end if;

  if b.status <> 'eingereicht' then
    raise exception 'Tankbeleg nicht prüfbar (Status %)', b.status;
  end if;
  if p_ocr_uebernommen and b.ocr_betrag is null then
    raise exception 'Kein OCR-Betrag vorhanden — Übernahme nicht möglich';
  end if;

  -- Montant final : décision EXPLICITE du gestionnaire — OCR repris (flag),
  -- correction manuelle, sinon la saisie du MA reste telle quelle.
  v_final := case
    when p_ocr_uebernommen then b.ocr_betrag
    when p_betrag_final is not null then round(p_betrag_final, 2)
    else b.beleg_betrag
  end;

  -- Rebooking de la différence (bon sens : beleg − gesendet, négatif = dette).
  v_neu := least(round(v_final - b.betrag_gesendet, 2), 0);
  if v_neu is distinct from b.verbucht_differenz then
    insert into public.ma_konto_bewegungen (mitarbeiter_id, betrag, grund, ref_tabelle, ref_id, created_by)
    values (b.mitarbeiter_id, v_neu - b.verbucht_differenz, 'korrektur', 'tankbelege', b.id, auth.uid());
    perform public.benachrichtige_mitarbeiter(
      b.mitarbeiter_id, 'tankbeleg_korrektur', 'info',
      'Tankbeleg korrigiert',
      format('Geprüfter Betrag: %s € — Konto um %s € angepasst.', v_final, v_neu - b.verbucht_differenz),
      'tankbelege', b.id
    );
  end if;

  update public.tankbelege
    set beleg_betrag = v_final,
        ocr_status = case
          when b.ocr_betrag is null then b.ocr_status
          when p_ocr_uebernommen then 'uebernommen'::public.ocr_status
          else 'korrigiert'::public.ocr_status
        end,
        status = 'geprueft',
        geprueft_von = auth.uid(),
        geprueft_am = now(),
        verbucht_differenz = v_neu
    where id = p_tankbeleg_id;

  update public.kraftstoff_anfragen set status = 'abgeschlossen' where id = b.anfrage_id;

  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'tankbeleg_id', p_tankbeleg_id,
    'betrag_final', v_final,
    'differenz', round(v_final - b.betrag_gesendet, 2)
  );
end $$;

grant execute on function public.tankbeleg_pruefen(uuid, numeric, boolean, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) aufrechnung_freischalten — le gestionnaire (dé)bloque la défalcation du
--    saldo négatif sur les prochaines demandes (cahier §15).
-- ---------------------------------------------------------------------------
create or replace function public.aufrechnung_freischalten(
  p_mitarbeiter_id uuid,
  p_an             boolean,
  p_request_id     text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_ev    bigint;
  v_saldo numeric(12,2);
begin
  if not public.authorize('kraftstoff.bearbeiten') then
    raise exception 'Keine Berechtigung (kraftstoff.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.mitarbeiter where id = p_mitarbeiter_id) then
    raise exception 'Mitarbeiter % nicht gefunden', p_mitarbeiter_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.aufrechnung_freischalten', 'ma_konten', null,
      jsonb_build_object('mitarbeiter_id', p_mitarbeiter_id, 'an', p_an, 'request_id', p_request_id),
      'rpc:aufrechnung_freischalten:' || p_request_id
    );
    if v_ev is null then
      select saldo into v_saldo from public.ma_konten where mitarbeiter_id = p_mitarbeiter_id;
      return jsonb_build_object('bereits_verarbeitet', true, 'mitarbeiter_id', p_mitarbeiter_id,
                                'saldo', coalesce(v_saldo, 0));
    end if;
  else
    perform public.log_event(
      'rpc.aufrechnung_freischalten', 'ma_konten', null,
      jsonb_build_object('mitarbeiter_id', p_mitarbeiter_id, 'an', p_an)
    );
  end if;

  insert into public.ma_konten (mitarbeiter_id, aufrechnung_freigeschaltet)
  values (p_mitarbeiter_id, p_an)
  on conflict (mitarbeiter_id) do update
    set aufrechnung_freigeschaltet = excluded.aufrechnung_freigeschaltet,
        updated_at = now();

  select saldo into v_saldo from public.ma_konten where mitarbeiter_id = p_mitarbeiter_id;
  return jsonb_build_object(
    'bereits_verarbeitet', false,
    'mitarbeiter_id', p_mitarbeiter_id,
    'aufrechnung_freigeschaltet', p_an,
    'saldo', v_saldo
  );
end $$;

grant execute on function public.aufrechnung_freischalten(uuid, boolean, text) to authenticated, service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717300000_p4_ln_re_tables.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717300000_p4_ln_re_tables.sql — P4 : Leistungsnachweise, motifs de rejet,
-- Rechnungen + Zuordnungen (PLAN-V2.md §2.4, cahier §12/§13/§14)
-- =============================================================================
-- Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md) :
--   « a chaque schicht le Leistungsnachweis sera demander au Sakra dans son
--     profil.. et lorsquil est envoyer le LN bearbeiter le prüfen et peut
--     rejetter en ecrivant une note specifiant pourquoi il rejette et la le
--     meme mitarbeter sera sommé de corriger et re-envoyer le LN. »
--   « c est lorsqu il accepte le LN associer a un schicht precis que le Ln se
--     coche sur le dit chantier. »
--   « le LN peut etre juste mais mal zugeornen par le sakra dans ce cas le LN
--     management doit pouvoir juste bien le zuordnen au bon chantier. »
--   « Le Rechnung sera detecter automatiquement dans le tableau de
--     Ausgangsrechnung .. mais sera soumis a une approuvance de LN manager. »
--   « on doit avoir un verlauf .. qui a fait quoi » → audit_zeile sur chaque table.
--
--   1. schichten.ln_status : coche 'X' posée par ln_pruefen à l'acceptation.
--   2. leistungsnachweise : cycle angefordert→eingereicht→abgelehnt/akzeptiert,
--      version, anzahl_ablehnungen (escalade Teamleiter à ≥ app_config seuil).
--   3. ln_ablehnungsgruende : catalogue standardisé (seedé) ; ln_ablehnungen :
--      motif + note par rejet (stats qualité par Sakra, impact note P5).
--   4. rechnungen (nummer unique, quelle import/manuell, storno, status) +
--      rechnung_zuordnungen (auto_vorschlag/manuell — la confirmation par le
--      LN-Manager est OBLIGATOIRE pour qu'un Vorschlag devienne définitif).
--   5. RLS : le Sakra voit SES LN ; ln_manager rw (via RPC) sur
--      leistungsnachweise/rechnungen/zuordnungen ; chefin/admin/teamleiter/
--      statistiker ro. Colonnes techniques verrouillées : écriture par RPC.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.ln_status as enum (
  'angefordert',   -- demandé au Sakra (déclenché à la planification, §2.4)
  'eingereicht',   -- LN uploadé par le Sakra, en attente de Prüfung
  'abgelehnt',     -- rejeté avec motif — le Sakra doit corriger & renvoyer
  'akzeptiert'     -- accepté par le LN-Manager → coche 'X' sur le Schicht
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rechnung_quelle as enum (
  'import',        -- détecté dans le tableau Ausgangsrechnung (Vorschlag auto)
  'manuell'        -- saisie manuelle (multi-chantiers/Storno/avoirs)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rechnung_status as enum (
  'offen',         -- pas encore rapprochée d'une Baustelle
  'zugeordnet',    -- au moins une Zuordnung confirmée par le LN-Manager
  'abgeschlossen'  -- clôturée (réservé aux phases aval : paiement, etc.)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.rechnung_zuordnung_typ as enum (
  'auto_vorschlag',-- proposée par le rapprochement 1:1 — à CONFIRMER
  'manuell'        -- posée à la main par le LN-Manager (confirmée d'emblée)
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) schichten.ln_status — coche 'X' du LN sur le chantier (Wortlaut : « le Ln
--    se coche sur le dit chantier » à l'acceptation). Posée EXCLUSIVEMENT par
--    ln_pruefen (security definer, sous josan.intern) ; le contrôle colonne
--    par colonne de P1/P2 ne la connaît pas (aucun rôle applicatif ne l'écrit).
-- ---------------------------------------------------------------------------
alter table public.schichten add column if not exists ln_status text;
comment on column public.schichten.ln_status is
  'Coche du Leistungsnachweis (''X'' = LN akzeptiert) — posée par ln_pruefen (§2.4).';

-- ---------------------------------------------------------------------------
-- 3) leistungsnachweise — un LN par Schicht (unique). Déclenché par le trigger
--    à la création d'une Zuweisung de fonction Sakra (fichier 300002).
-- ---------------------------------------------------------------------------
create table if not exists public.leistungsnachweise (
  id                  uuid primary key default gen_random_uuid(),
  baustelle_id        uuid not null references public.baustellen (id),
  schicht_id          uuid not null unique references public.schichten (id) on delete cascade,
  sakra_mitarbeiter_id uuid references public.mitarbeiter (id),  -- le Sakra sommé de fournir le LN
  datei_id            uuid references public.dateien (id),       -- le fichier LN uploadé
  status              public.ln_status not null default 'angefordert',
  version             int not null default 1,                    -- +1 à chaque nouvelle demande de correction
  anzahl_ablehnungen  int not null default 0,                    -- escalade Teamleiter à ≥ seuil (app_config)
  angefordert_am      timestamptz not null default now(),
  eingereicht_am      timestamptz,
  geprueft_am         timestamptz,
  geprueft_von        uuid references public.profiles (id),
  client_request_id   text unique,                               -- idempotence de l'einreichen
  source_key          text unique,                               -- idempotence migration state:ln (§6)
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  created_by          uuid references public.profiles (id)
);
create index if not exists leistungsnachweise_baustelle_idx on public.leistungsnachweise (baustelle_id);
create index if not exists leistungsnachweise_sakra_idx on public.leistungsnachweise (sakra_mitarbeiter_id);
create index if not exists leistungsnachweise_status_idx on public.leistungsnachweise (status);
comment on table public.leistungsnachweise is
  'Cycle LN (§2.4) : angefordert (auto à la planif Sakra) → eingereicht → abgelehnt (motivé) / akzeptiert (coche le Schicht).';

-- ---------------------------------------------------------------------------
-- 4) ln_ablehnungsgruende — catalogue standardisé (seedé ci-dessous) :
--    motifs de rejet réutilisables → stats qualité par Sakra, impact note (P5).
-- ---------------------------------------------------------------------------
create table if not exists public.ln_ablehnungsgruende (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,      -- clé stable (seed idempotent)
  bezeichnung text not null,             -- libellé DE affiché
  sortierung  int not null default 0,
  aktiv       boolean not null default true,
  created_at  timestamptz not null default now()
);

insert into public.ln_ablehnungsgruende (code, bezeichnung, sortierung) values
  ('unleserlich',          'Unleserlich',           10),
  ('unvollstaendig',       'Unvollständig',         20),
  ('falsche_baustelle',    'Falsche Baustelle',     30),
  ('fehlende_unterschrift','Fehlende Unterschrift', 40),
  ('falsches_datum',       'Falsches Datum',        50),
  ('sonstiges',            'Sonstiges',             99)
on conflict (code) do nothing;

-- ---------------------------------------------------------------------------
-- 5) ln_ablehnungen — un enregistrement par rejet (grund + note libre).
-- ---------------------------------------------------------------------------
create table if not exists public.ln_ablehnungen (
  id          uuid primary key default gen_random_uuid(),
  ln_id       uuid not null references public.leistungsnachweise (id) on delete cascade,
  grund_id    uuid references public.ln_ablehnungsgruende (id),
  note        text,                       -- la note « specifiant pourquoi il rejette » (Wortlaut)
  erstellt_von uuid references public.profiles (id),
  erstellt_am timestamptz not null default now()
);
create index if not exists ln_ablehnungen_ln_idx on public.ln_ablehnungen (ln_id);

-- ---------------------------------------------------------------------------
-- 6) rechnungen — détectées dans l'Ausgangsrechnung (import) ou saisies à la
--    main (manuell) ; toujours soumises à l'approbation du LN-Manager.
-- ---------------------------------------------------------------------------
create table if not exists public.rechnungen (
  id                uuid primary key default gen_random_uuid(),
  nummer            text not null unique,
  betrag            numeric(12,2),
  datum             date,
  kunde             text,
  quelle            public.rechnung_quelle not null default 'import',
  storno            boolean not null default false,
  status            public.rechnung_status not null default 'offen',
  source_key        text unique,          -- idempotence migration state:rechnreg (§6)
  client_request_id text unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  created_by        uuid references public.profiles (id)
);
create index if not exists rechnungen_kunde_idx on public.rechnungen (kunde);
create index if not exists rechnungen_status_idx on public.rechnungen (status);

-- ---------------------------------------------------------------------------
-- 7) rechnung_zuordnungen — rapprochement Rechnung ↔ Baustelle. Un
--    auto_vorschlag n'est DÉFINITIF qu'une fois bestaetigt_von/am posés par le
--    LN-Manager (Wortlaut : « soumis a une approuvance de LN manager »). Une
--    Zuordnung manuelle est confirmée d'emblée (posée par le LN-Manager).
-- ---------------------------------------------------------------------------
create table if not exists public.rechnung_zuordnungen (
  id            uuid primary key default gen_random_uuid(),
  rechnung_id   uuid not null references public.rechnungen (id) on delete cascade,
  baustelle_id  uuid not null references public.baustellen (id),
  typ           public.rechnung_zuordnung_typ not null default 'auto_vorschlag',
  betrag_anteil numeric(12,2),            -- part imputée à cette Baustelle (multi-chantiers)
  bestaetigt_von uuid references public.profiles (id),
  bestaetigt_am timestamptz,             -- null tant que le Vorschlag n'est pas confirmé
  created_at    timestamptz not null default now(),
  created_by    uuid references public.profiles (id)
);
create index if not exists rechnung_zuordnungen_rechnung_idx on public.rechnung_zuordnungen (rechnung_id);
create index if not exists rechnung_zuordnungen_baustelle_idx on public.rechnung_zuordnungen (baustelle_id);
create index if not exists rechnung_zuordnungen_offen_idx on public.rechnung_zuordnungen (created_at) where bestaetigt_am is null;
comment on column public.rechnung_zuordnungen.bestaetigt_am is
  'null = Vorschlag en attente ; posé = confirmé par le LN-Manager (devient définitif, §2.4).';

-- ---------------------------------------------------------------------------
-- 8) Triggers techniques : updated_at + audit (« verlauf : qui a fait quoi »).
--    created_by forcé à auth.uid() pour les clients JWT (rechnungen manuelles).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.leistungsnachweise;
create trigger trg_90_updated_at before update on public.leistungsnachweise
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.rechnungen;
create trigger trg_90_updated_at before update on public.rechnungen
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_04_created_by on public.rechnungen;
create trigger trg_04_created_by before insert on public.rechnungen
  for each row execute function public.erzwinge_created_by();

drop trigger if exists trg_99_audit on public.leistungsnachweise;
create trigger trg_99_audit after insert or update or delete on public.leistungsnachweise
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ln_ablehnungen;
create trigger trg_99_audit after insert or update or delete on public.ln_ablehnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.rechnungen;
create trigger trg_99_audit after insert or update or delete on public.rechnungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.rechnung_zuordnungen;
create trigger trg_99_audit after insert or update or delete on public.rechnung_zuordnungen
  for each row execute function public.audit_zeile();
-- ln_ablehnungsgruende : catalogue quasi statique, pas d'audit.

-- ---------------------------------------------------------------------------
-- 9) RLS — deny by default. Écriture des LN/rechnungen/zuordnungen par les RPC
--    security definer (fichier 300001) : aucune policy d'écriture cliente sur
--    leistungsnachweise / rechnung_zuordnungen, et pas de GRANT d'écriture
--    (verrouillage plus fort que colonne par colonne, comme en P3 Kraftstoff).
-- ---------------------------------------------------------------------------
alter table public.leistungsnachweise    enable row level security;
alter table public.ln_ablehnungsgruende  enable row level security;
alter table public.ln_ablehnungen        enable row level security;
alter table public.rechnungen            enable row level security;
alter table public.rechnung_zuordnungen  enable row level security;

-- leistungsnachweise : le Sakra voit SES LN ; ln.select = ln_manager (rw via
-- RPC) + GF/teamleiter/statistiker/admin (ro).
drop policy if exists leistungsnachweise_select on public.leistungsnachweise;
create policy leistungsnachweise_select on public.leistungsnachweise
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- Catalogue de motifs : lisible par tout compte connecté (affiché au Sakra
-- dans le motif du rejet reçu) ; maintenance réservée au LN-Manager/Admin.
drop policy if exists ln_ablehnungsgruende_select on public.ln_ablehnungsgruende;
create policy ln_ablehnungsgruende_select on public.ln_ablehnungsgruende
  for select to authenticated using (true);
drop policy if exists ln_ablehnungsgruende_schreiben on public.ln_ablehnungsgruende;
create policy ln_ablehnungsgruende_schreiben on public.ln_ablehnungsgruende
  for all to authenticated
  using ((select public.authorize('ln.bearbeiten')))
  with check ((select public.authorize('ln.bearbeiten')));

-- ln_ablehnungen : le Sakra voit les rejets de SES LN (le motif qui le somme
-- de corriger) ; ln.select voit tout. Écriture par RPC uniquement.
drop policy if exists ln_ablehnungen_select on public.ln_ablehnungen;
create policy ln_ablehnungen_select on public.ln_ablehnungen
  for select to authenticated
  using (
    (select public.authorize('ln.select'))
    or exists (
      select 1 from public.leistungsnachweise l
      where l.id = ln_id
        and l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )
  );

-- rechnungen : lecture ln.select ; création manuelle par le LN-Manager
-- (ln.bearbeiten) — les imports arrivent par service_role (bypass RLS). Le
-- changement de statut passe par les RPC (aucune policy UPDATE cliente).
drop policy if exists rechnungen_select on public.rechnungen;
create policy rechnungen_select on public.rechnungen
  for select to authenticated
  using ((select public.authorize('ln.select')));
drop policy if exists rechnungen_insert on public.rechnungen;
create policy rechnungen_insert on public.rechnungen
  for insert to authenticated
  with check ((select public.authorize('ln.bearbeiten')) and quelle = 'manuell');

-- rechnung_zuordnungen : lecture ln.select ; écriture par RPC uniquement.
drop policy if exists rechnung_zuordnungen_select on public.rechnung_zuordnungen;
create policy rechnung_zuordnungen_select on public.rechnung_zuordnungen
  for select to authenticated
  using ((select public.authorize('ln.select')));

-- ---------------------------------------------------------------------------
-- 10) GRANTs — SELECT (+ INSERT rechnungen manuelles) ; l'écriture du cycle
--     passe par les RPC. service_role : tout (imports, Edge Functions).
-- ---------------------------------------------------------------------------
grant select on
  public.leistungsnachweise,
  public.ln_ablehnungsgruende,
  public.ln_ablehnungen,
  public.rechnung_zuordnungen
to authenticated;
grant select, insert on public.rechnungen to authenticated;
grant insert, update, delete on public.ln_ablehnungsgruende to authenticated;

grant all on public.leistungsnachweise, public.ln_ablehnungsgruende,
             public.ln_ablehnungen, public.rechnungen,
             public.rechnung_zuordnungen to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717300001_p4_ln_re_rpcs.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717300001_p4_ln_re_rpcs.sql — P4 : RPC idempotents LN / Rechnungen
-- =============================================================================
-- PLAN-V2.md §1.1 (écriture métier = RPC security definer, idempotence par
-- client_request_id via log_event/event_idempotenz, event_log dans la même
-- transaction), §2.4, §5 et cahier §12/§13/§14 :
--   - ln_anfordern(schicht_id) — crée la ligne LN 'angefordert' du Schicht +
--     notifie le Sakra + pose la relance ln_korrektur (J+1). Appelée par le
--     trigger de planification Sakra (fichier 300002). Idempotente (1 LN/Schicht).
--   - ln_einreichen(ln_id, datei_id) — le Sakra dépose son LN → 'eingereicht',
--     notifie le LN-Manager, coupe la relance.
--   - ln_pruefen(ln_id, akzeptiert, grund_id, note) — le LN-Manager valide ou
--     rejette : akzeptiert → 'akzeptiert' + coche schichten.ln_status='X' ;
--     refus → 'abgelehnt', anzahl_ablehnungen++, ln_ablehnung créée, notif
--     Sakra « korrigieren & neu hochladen », et à ≥ seuil app_config →
--     escalade (notification au rôle d'escalade, §5 routage strict).
--   - ln_neu_zuordnen(ln_id, baustelle_id) — re-zuordnen un LN mal affecté.
--   - rechnung_zuordnen / rechnung_zuordnung_bestaetigen — file manuelle +
--     confirmation OBLIGATOIRE d'un Vorschlag (devient définitif).
--   - rechnung_vorschlag_generieren — rapprochement 1:1 nummer/kunde (base de
--     la logique matchRechnung du legacy), en attente de confirmation.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Helpers internes.
-- ---------------------------------------------------------------------------

-- Le profil actif du Sakra (pour empfänger notification/erinnerung) — 1er compte.
create or replace function public.ln_sakra_profil(p_mitarbeiter uuid)
returns uuid
language sql stable
security definer set search_path = public, pg_temp
as $$
  select p.id from public.profiles p
  where p.mitarbeiter_uuid = p_mitarbeiter and p.aktiv
  order by p.created_at limit 1
$$;

-- Rôle d'escalade LN (défaut teamleiter — cf. décision actée). Le rôle
-- teamleiter existe côté v2 (enum P1) ; la config le rend surchargeable.
create or replace function public.ln_eskalation_rolle()
returns public.rolle
language sql stable
security definer set search_path = public, pg_temp
as $$
  select coalesce(
    (select (value #>> '{}')::public.rolle from public.app_config where key = 'ln_eskalation_rolle'),
    'teamleiter'::public.rolle
  )
$$;

revoke execute on function public.ln_sakra_profil(uuid) from public;
revoke execute on function public.ln_eskalation_rolle() from public;
grant execute on function public.ln_sakra_profil(uuid) to service_role;
grant execute on function public.ln_eskalation_rolle() to service_role;

-- ---------------------------------------------------------------------------
-- 1) ln_anfordern(schicht_id) — appelée par le trigger de planification Sakra.
--    Crée UNE ligne LN 'angefordert' par Schicht (unique), déduit le Sakra
--    (mitarbeiter.funktionen @> '{SAKRA}' planifié sur ce Schicht), notifie ce
--    Sakra et pose la relance ln_korrektur (J+1 — infra P2 réutilisée).
--    Idempotente : un 2ᵉ Sakra sur le même Schicht ne recrée rien.
-- ---------------------------------------------------------------------------
create or replace function public.ln_anfordern(
  p_schicht_id uuid,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_baustelle uuid;
  v_datum     date;
  v_sakra     uuid;
  v_profil    uuid;
  v_id        uuid;
  v_ev        bigint;
begin
  select s.baustelle_id, s.datum into v_baustelle, v_datum
    from public.schichten s where s.id = p_schicht_id;
  if v_baustelle is null then
    raise exception 'Schicht % nicht gefunden', p_schicht_id;
  end if;

  -- Sakra planifié sur ce Schicht (le 1er par ancienneté de Zuweisung).
  select z.mitarbeiter_id into v_sakra
    from public.zuweisungen z
    join public.mitarbeiter m on m.id = z.mitarbeiter_id
    where z.schicht_id = p_schicht_id
      and m.funktionen @> array['SAKRA']
    order by z.created_at
    limit 1;

  -- Idempotence : 1 LN par Schicht.
  insert into public.leistungsnachweise (baustelle_id, schicht_id, sakra_mitarbeiter_id, status)
  values (v_baustelle, p_schicht_id, v_sakra, 'angefordert')
  on conflict (schicht_id) do nothing
  returning id into v_id;

  if v_id is null then
    select id into v_id from public.leistungsnachweise where schicht_id = p_schicht_id;
    return jsonb_build_object('bereits_vorhanden', true, 'ln_id', v_id);
  end if;

  if p_request_id is not null then
    perform public.log_event(
      'rpc.ln_anfordern', 'leistungsnachweise', v_id,
      jsonb_build_object('schicht_id', p_schicht_id, 'sakra_mitarbeiter_id', v_sakra, 'request_id', p_request_id),
      'rpc:ln_anfordern:' || p_request_id
    );
  else
    perform public.log_event(
      'rpc.ln_anfordern', 'leistungsnachweise', v_id,
      jsonb_build_object('schicht_id', p_schicht_id, 'sakra_mitarbeiter_id', v_sakra)
    );
  end if;

  -- Notification + relance ciblées sur le SEUL Sakra concerné (§5 routage strict).
  if v_sakra is not null then
    perform public.benachrichtige_mitarbeiter(
      v_sakra, 'ln_angefordert', 'wichtig',
      'Leistungsnachweis angefordert',
      format('Bitte den LN zur Schicht am %s hochladen.', to_char(v_datum, 'DD.MM.YYYY')),
      'leistungsnachweise', v_id
    );
    v_profil := public.ln_sakra_profil(v_sakra);
    insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
    values ('ln_korrektur', 'leistungsnachweise', v_id, v_profil,
            (v_datum + 1)::timestamptz, 1, public.ln_eskalation_rolle());
  end if;

  return jsonb_build_object('bereits_vorhanden', false, 'ln_id', v_id, 'sakra_mitarbeiter_id', v_sakra);
end $$;

grant execute on function public.ln_anfordern(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 2) ln_einreichen(ln_id, datei_id) — le Sakra (propriétaire) dépose son LN.
--    Le LN-Manager peut aussi le faire (ln.bearbeiten). Coupe la relance,
--    notifie le LN-Manager. Statut angefordert/abgelehnt → eingereicht.
-- ---------------------------------------------------------------------------
create or replace function public.ln_einreichen(
  p_ln_id      uuid,
  p_datei_id   uuid default null,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ma uuid := public.eigene_mitarbeiter_id();
  v_ev bigint;
begin
  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  -- Propriétaire (le Sakra) ou LN-Manager ; le serveur (jwt null) passe (§6).
  if public.jwt_rolle() is not null
     and l.sakra_mitarbeiter_id is distinct from v_ma
     and not public.authorize('ln.bearbeiten') then
    raise exception 'Leistungsnachweis gehört nicht zum eigenen Konto' using errcode = '42501';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id, 'request_id', p_request_id),
      'rpc:ln_einreichen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_einreichen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('datei_id', p_datei_id)
    );
  end if;

  if l.status not in ('angefordert', 'abgelehnt') then
    raise exception 'LN im Status % kann nicht eingereicht werden', l.status;
  end if;

  update public.leistungsnachweise
    set status = 'eingereicht',
        datei_id = coalesce(p_datei_id, datei_id),
        eingereicht_am = now()
    where id = p_ln_id;

  -- La relance de correction est traitée : le LN est arrivé.
  update public.erinnerungen set aktiv = false
    where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

  -- File de Prüfung du LN-Manager (§5 : uniquement ce profil).
  perform public.benachrichtige_rolle(
    'ln_manager', 'ln_eingereicht', 'wichtig',
    'Leistungsnachweis zu prüfen',
    'Ein LN wurde eingereicht und wartet auf Prüfung.',
    'leistungsnachweise', p_ln_id
  );

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'eingereicht');
end $$;

grant execute on function public.ln_einreichen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 3) ln_pruefen(ln_id, akzeptiert, grund_id, note) — le LN-Manager valide ou
--    rejette. akzeptiert → coche le Schicht (schichten.ln_status='X') ; refus →
--    ln_ablehnung + anzahl_ablehnungen++ + version++ + notif Sakra ; à ≥ seuil
--    (app_config ln_eskalation_ablehnungen, défaut 2) → escalade au rôle
--    d'escalade (§5). L'infra de relance ln_korrektur (P2) est réutilisée.
-- ---------------------------------------------------------------------------
create or replace function public.ln_pruefen(
  p_ln_id      uuid,
  p_akzeptiert boolean,
  p_grund_id   uuid default null,
  p_note       text default null,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev      bigint;
  v_anzahl  int;
  v_seuil   numeric;
  v_profil  uuid;
  v_eskaliert boolean := false;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_pruefen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'grund_id', p_grund_id, 'request_id', p_request_id),
      'rpc:ln_pruefen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_pruefen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('akzeptiert', p_akzeptiert, 'grund_id', p_grund_id)
    );
  end if;

  if l.status <> 'eingereicht' then
    raise exception 'Nur ein eingereichter LN kann geprüft werden (Status %)', l.status;
  end if;

  if p_akzeptiert then
    update public.leistungsnachweise
      set status = 'akzeptiert', geprueft_von = auth.uid(), geprueft_am = now()
      where id = p_ln_id;

    -- Coche le LN sur le Schicht (Wortlaut). Sous josan.intern : exempté du
    -- contrôle colonne par colonne (ln_status n'appartient à aucun rôle).
    perform set_config('josan.intern', 'on', true);
    update public.schichten set ln_status = 'X' where id = l.schicht_id;
    perform set_config('josan.intern', '', true);

    update public.erinnerungen set aktiv = false
      where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id and aktiv;

    if l.sakra_mitarbeiter_id is not null then
      perform public.benachrichtige_mitarbeiter(
        l.sakra_mitarbeiter_id, 'ln_akzeptiert', 'info',
        'Leistungsnachweis akzeptiert',
        'Der LN wurde akzeptiert — vielen Dank.',
        'leistungsnachweise', p_ln_id
      );
    end if;

    return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'akzeptiert', 'eskaliert', false);
  end if;

  -- Refus motivé.
  v_anzahl := l.anzahl_ablehnungen + 1;
  update public.leistungsnachweise
    set status = 'abgelehnt',
        anzahl_ablehnungen = v_anzahl,
        version = l.version + 1,
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  insert into public.ln_ablehnungen (ln_id, grund_id, note, erstellt_von)
  values (p_ln_id, p_grund_id, p_note, auth.uid());

  -- Le même Sakra est sommé de corriger & renvoyer (§5 : ce seul Sakra).
  if l.sakra_mitarbeiter_id is not null then
    perform public.benachrichtige_mitarbeiter(
      l.sakra_mitarbeiter_id, 'ln_abgelehnt', 'wichtig',
      'Leistungsnachweis abgelehnt',
      coalesce(nullif(btrim(p_note), ''), 'Bitte korrigieren & neu hochladen.') || ' — Korrigieren & neu hochladen.',
      'leistungsnachweise', p_ln_id
    );
    -- Relance de correction (re)activée.
    v_profil := public.ln_sakra_profil(l.sakra_mitarbeiter_id);
    update public.erinnerungen
      set stufe = 1, naechste_am = now() + interval '1 day', aktiv = true,
          empfaenger_id = coalesce(v_profil, empfaenger_id)
      where typ = 'ln_korrektur' and ref_tabelle = 'leistungsnachweise' and ref_id = p_ln_id;
    if not found then
      insert into public.erinnerungen (typ, ref_tabelle, ref_id, empfaenger_id, naechste_am, stufe, eskalation_rolle)
      values ('ln_korrektur', 'leistungsnachweise', p_ln_id, v_profil,
              now() + interval '1 day', 1, public.ln_eskalation_rolle());
    end if;
  end if;

  -- Escalade au rôle d'escalade à partir du seuil de rejets (§2.4, §5).
  select (value #>> '{}')::numeric into v_seuil
    from public.app_config where key = 'ln_eskalation_ablehnungen';
  v_seuil := coalesce(v_seuil, 2);
  if v_anzahl >= v_seuil then
    perform public.benachrichtige_rolle(
      public.ln_eskalation_rolle(), 'ln_eskalation', 'kritisch',
      'Eskalation: Leistungsnachweis mehrfach abgelehnt',
      format('LN %s-mal abgelehnt — bitte übernehmen.', v_anzahl),
      'leistungsnachweise', p_ln_id
    );
    v_eskaliert := true;
  end if;

  return jsonb_build_object(
    'bereits_verarbeitet', false, 'ln_id', p_ln_id, 'status', 'abgelehnt',
    'anzahl_ablehnungen', v_anzahl, 'eskaliert', v_eskaliert
  );
end $$;

grant execute on function public.ln_pruefen(uuid, boolean, uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) ln_neu_zuordnen(ln_id, baustelle_id) — le LN-Manager rattache un LN
--    « juste mais mal zugeordnet » à la bonne Baustelle (Wortlaut §14).
-- ---------------------------------------------------------------------------
create or replace function public.ln_neu_zuordnen(
  p_ln_id       uuid,
  p_baustelle_id uuid,
  p_request_id  text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'request_id', p_request_id),
      'rpc:ln_neu_zuordnen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'baustelle_id', l.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id)
    );
  end if;

  update public.leistungsnachweise set baustelle_id = p_baustelle_id where id = p_ln_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'alte_baustelle', l.baustelle_id, 'baustelle_id', p_baustelle_id);
end $$;

grant execute on function public.ln_neu_zuordnen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) rechnung_zuordnen(rechnung_id, baustelle_id) — file MANUELLE (multi-
--    chantiers, Storno, avoirs). Posée par le LN-Manager = confirmée d'emblée.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_zuordnen(
  p_rechnung_id  uuid,
  p_baustelle_id uuid,
  p_betrag_anteil numeric default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_ev bigint;
  v_id uuid;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into r from public.rechnungen where id = p_rechnung_id for update;
  if not found then
    raise exception 'Rechnung % nicht gefunden', p_rechnung_id;
  end if;
  if r.storno then
    raise exception 'Stornierte Rechnung kann nicht zugeordnet werden';
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.rechnung_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'betrag_anteil', p_betrag_anteil, 'request_id', p_request_id),
      'rpc:rechnung_zuordnen:' || p_request_id
    );
    if v_ev is null then
      select id into v_id from public.rechnung_zuordnungen
        where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id and typ = 'manuell'
        order by created_at desc limit 1;
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'betrag_anteil', p_betrag_anteil)
    );
  end if;

  insert into public.rechnung_zuordnungen
    (rechnung_id, baustelle_id, typ, betrag_anteil, bestaetigt_von, bestaetigt_am, created_by)
  values
    (p_rechnung_id, p_baustelle_id, 'manuell', coalesce(p_betrag_anteil, r.betrag), auth.uid(), now(), auth.uid())
  returning id into v_id;

  update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', v_id, 'rechnung_id', p_rechnung_id);
end $$;

grant execute on function public.rechnung_zuordnen(uuid, uuid, numeric, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) rechnung_zuordnung_bestaetigen(id) — le LN-Manager confirme un Vorschlag
--    auto → il devient DÉFINITIF (bestaetigt_von/am posés, Rechnung zugeordnet).
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_zuordnung_bestaetigen(
  p_id         uuid,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  z record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into z from public.rechnung_zuordnungen where id = p_id for update;
  if not found then
    raise exception 'Zuordnung % nicht gefunden', p_id;
  end if;
  if z.bestaetigt_am is not null then
    return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', p_id);
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.rechnung_zuordnung_bestaetigen', 'rechnung_zuordnungen', p_id,
      jsonb_build_object('rechnung_id', z.rechnung_id, 'request_id', p_request_id),
      'rpc:rechnung_zuordnung_bestaetigen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', p_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zuordnung_bestaetigen', 'rechnung_zuordnungen', p_id,
      jsonb_build_object('rechnung_id', z.rechnung_id)
    );
  end if;

  update public.rechnung_zuordnungen
    set bestaetigt_von = auth.uid(), bestaetigt_am = now()
    where id = p_id;
  update public.rechnungen set status = 'zugeordnet' where id = z.rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', p_id, 'rechnung_id', z.rechnung_id);
end $$;

grant execute on function public.rechnung_zuordnung_bestaetigen(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 7) rechnung_vorschlag_generieren(rechnung_id?) — rapprochement 1:1 (reprend
--    l'esprit de matchRechnung du legacy) : d'abord par numéro (Baustelle dont
--    auftrag_nr = nummer), sinon par kunde s'il n'y a QU'UNE Baustelle non
--    stornierte du même client (cas 1:1). Un Vorschlag auto_vorschlag est créé
--    (non confirmé) et le LN-Manager est notifié (§5). p_rechnung_id null =
--    balayage de toutes les Rechnungen import sans Zuordnung.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_vorschlag_generieren(
  p_rechnung_id uuid default null,
  p_request_id  text default null
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r record;
  v_baustelle uuid;
  v_ids uuid[];
  v_n int := 0;
  v_zid uuid;
begin
  if p_request_id is not null then
    if public.log_event(
      'rpc.rechnung_vorschlag_generieren', 'rechnungen', p_rechnung_id,
      jsonb_build_object('request_id', p_request_id),
      'rpc:rechnung_vorschlag_generieren:' || p_request_id
    ) is null then
      return 0;  -- rejeu
    end if;
  end if;

  for r in
    select * from public.rechnungen re
    where re.quelle = 'import' and not re.storno
      and (p_rechnung_id is null or re.id = p_rechnung_id)
      and not exists (select 1 from public.rechnung_zuordnungen z where z.rechnung_id = re.id)
  loop
    v_baustelle := null;

    -- a) Rapprochement par numéro (auftrag_nr = nummer) — 1:1 strict.
    select array_agg(b.id) into v_ids
      from public.baustellen b
      where b.status <> 'storniert'
        and b.auftrag_nr is not null and b.auftrag_nr = r.nummer;
    if coalesce(array_length(v_ids, 1), 0) = 1 then
      v_baustelle := v_ids[1];
    -- b) Sinon par client — seulement s'il existe UNE seule Baustelle du kunde.
    elsif r.kunde is not null then
      select array_agg(b.id) into v_ids
        from public.baustellen b
        where b.status <> 'storniert' and b.kunde = r.kunde;
      if coalesce(array_length(v_ids, 1), 0) = 1 then
        v_baustelle := v_ids[1];
      end if;
    end if;

    if v_baustelle is not null then
      insert into public.rechnung_zuordnungen (rechnung_id, baustelle_id, typ, betrag_anteil)
      values (r.id, v_baustelle, 'auto_vorschlag', r.betrag)
      returning id into v_zid;

      -- File de confirmation du LN-Manager (§5 : ce seul profil).
      perform public.benachrichtige_rolle(
        'ln_manager', 'rechnung_zuordnung_vorschlag', 'wichtig',
        format('Rechnung %s zuzuordnen', r.nummer),
        format('Vorschlag: Zuordnung zu einer Baustelle — bitte bestätigen (%s).',
               coalesce(r.betrag::text || ' €', 'ohne Betrag')),
        'rechnung_zuordnungen', v_zid
      );
      v_n := v_n + 1;
    end if;
  end loop;

  return v_n;
end $$;

grant execute on function public.rechnung_vorschlag_generieren(uuid, text) to authenticated, service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717300002_p4_ln_re_triggers.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717300002_p4_ln_re_triggers.sql — P4 : déclencheurs automatiques LN/RE
-- =============================================================================
-- PLAN-V2.md §2.4 / §5 et Wortlaut §13/§14 :
--   1. Zuweisung de fonction Sakra créée → ln_anfordern automatique (ligne LN
--      'angefordert' + notification au Sakra + relance ln_korrektur J+1).
--      « a chaque schicht le Leistungsnachweis sera demander au Sakra ».
--   2. Rechnung importée (quelle=import) → Vorschlag de Zuordnung 1:1 auto en
--      attente de confirmation du LN-Manager (« detecter automatiquement dans
--      le tableau de Ausgangsrechnung .. soumis a une approuvance de LN manager »).
--
-- Nommage : trg_72 sur zuweisungen (après trg_70_benachrichtigung P2, avant
-- trg_99_audit) ; trg_50 sur rechnungen (avant l'audit).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) AFTER INSERT zuweisungen : le MA planifié a-t-il la fonction SAKRA ?
--    (variante Sakra = mitarbeiter.funktionen @> '{SAKRA}', §3.1.) Si oui, on
--    demande le LN du Schicht (idempotent : 1 LN par Schicht — un 2ᵉ Sakra ne
--    recrée rien). Ne fire QU'à l'INSERT : les changements de statut du MA
--    (bestätigen/ablehnen) ne relancent pas de demande.
-- ---------------------------------------------------------------------------
create or replace function public.zuweisung_ln_anfordern()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from public.mitarbeiter m
    where m.id = new.mitarbeiter_id and m.funktionen @> array['SAKRA']
  ) then
    perform public.ln_anfordern(new.schicht_id);
  end if;
  return new;
end $$;

drop trigger if exists trg_72_ln_anfordern on public.zuweisungen;
create trigger trg_72_ln_anfordern after insert on public.zuweisungen
  for each row execute function public.zuweisung_ln_anfordern();

-- ---------------------------------------------------------------------------
-- 2) AFTER INSERT rechnungen : une Rechnung importée déclenche le
--    rapprochement 1:1 (Vorschlag en attente de confirmation LN-Manager). Les
--    Rechnungen manuelles ne sont pas rapprochées automatiquement (le
--    LN-Manager les zuordne lui-même via rechnung_zuordnen).
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_import_vorschlag()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.quelle = 'import' and not new.storno then
    perform public.rechnung_vorschlag_generieren(new.id);
  end if;
  return new;
end $$;

drop trigger if exists trg_50_vorschlag on public.rechnungen;
create trigger trg_50_vorschlag after insert on public.rechnungen
  for each row execute function public.rechnung_import_vorschlag();

-- >>>>>>>>>>>>>>>>>>>> 20260717350000_p4korr_ln_zeitraum.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717350000_p4korr_ln_zeitraum.sql — P4-Korrektur : LN sur Leistungszeitraum
-- =============================================================================
-- Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md, ajout 17.07.2026) :
--   « je t ai dit que chaque baustellebox doit avoir un LN zugeordnet et un lN
--     comme un Rechnung peuvent avoir un leistungszeitraum. si le ln est sur un
--     zeitraum le leistungsnachweis manager doit pouvoir accepter le vorschag ou
--     le zuordnen manuellement »
--
-- Constat de la v1 P4 : le LN était modélisé « 1 LN = 1 Schicht »
-- (leistungsnachweise.schicht_id UNIQUE). Wilfrid veut qu'un **Baustellenbox**
-- (un bloc du Kasten couvrant une Baustelle sur un span de jours) porte **UN**
-- LN zugeordnet sur un **Leistungszeitraum** (von_datum → bis_datum), comme un
-- Rechnung. L'app **propose** ce Zeitraum (Vorschlag = span de jours de la box)
-- et le LN-Manager **accepte le Vorschlag** OU **zuordnet manuellement** (ajuste
-- la période et/ou la Baustelle). L'acceptation coche le LN sur TOUTES les
-- Schichten couvertes par le Zeitraum.
--
-- Ce que fait cette migration :
--   1. leistungsnachweise : + von_datum / bis_datum / zuordnung_typ (vorschlag|
--      manuell) / zuordnung_bestaetigt_von / zuordnung_bestaetigt_am. schicht_id
--      devient NULLABLE (gardé pour la compat « 1 LN = 1 Schicht » des triggers
--      P4 ; un LN de Zeitraum a schicht_id NULL et couvre plusieurs Schichten).
--   2. ln_schichten (ln_id, schicht_id) : table de liaison N:N — les Schichten
--      couvertes par un LN de Zeitraum.
--   3. RPC ln_zeitraum_vorschlag(baustelle, von, bis) : crée/maj LE Vorschlag de
--      la box (1 LN par Baustellenbox) ; ln_zuordnung_bestaetigen(ln) : accepte
--      le Vorschlag ; ln_zuordnung_manuell(ln, baustelle, von, bis) : ajuste
--      période + Baustelle. Acceptation/Zuordnung → coche ln_status='X' sur
--      TOUTES les Schichten du Zeitraum (mécanisme josan.intern, comme ln_pruefen).
--
-- Rien du modèle P4 « 1 LN = 1 Schicht » n'est cassé (ln_anfordern / ln_einreichen
-- / ln_pruefen restent valides ; la section R du db-test continue de passer).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Enum du type de Zuordnung d'un LN de Zeitraum (distinct de
--    rechnung_zuordnung_typ) : vorschlag (proposé par l'app, à confirmer) /
--    manuell (posé/ajusté par le LN-Manager, confirmé d'emblée).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.ln_zuordnung_typ as enum (
  'vorschlag',  -- span proposé par l'app pour la Baustellenbox — à confirmer
  'manuell'     -- période/Baustelle ajustées à la main par le LN-Manager
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 2) leistungsnachweise : colonnes Leistungszeitraum + confirmation de Zuordnung.
--    schicht_id NULLABLE : un LN de Zeitraum n'est plus lié à UN Schicht unique
--    (il couvre plusieurs Schichten via ln_schichten). La contrainte UNIQUE sur
--    schicht_id subsiste et reste valide (les LN de Zeitraum ont schicht_id NULL,
--    et Postgres considère les NULL comme distincts → pas de collision).
-- ---------------------------------------------------------------------------
alter table public.leistungsnachweise
  add column if not exists von_datum date,
  add column if not exists bis_datum date,
  add column if not exists zuordnung_typ public.ln_zuordnung_typ,
  add column if not exists zuordnung_bestaetigt_von uuid references public.profiles (id),
  add column if not exists zuordnung_bestaetigt_am timestamptz;

alter table public.leistungsnachweise alter column schicht_id drop not null;

comment on column public.leistungsnachweise.von_datum is
  'Début du Leistungszeitraum (LN de Baustellenbox) — NULL pour un LN « 1 Schicht ».';
comment on column public.leistungsnachweise.bis_datum is
  'Fin du Leistungszeitraum (inclus).';
comment on column public.leistungsnachweise.zuordnung_typ is
  'vorschlag = span proposé (à confirmer) ; manuell = ajusté par le LN-Manager.';
comment on column public.leistungsnachweise.zuordnung_bestaetigt_am is
  'null = Vorschlag en attente ; posé = accepté/zugeordnet (devient définitif).';

create index if not exists leistungsnachweise_zeitraum_idx
  on public.leistungsnachweise (baustelle_id, von_datum, bis_datum)
  where schicht_id is null;

-- ---------------------------------------------------------------------------
-- 3) ln_schichten — liaison N:N LN ↔ Schichten couvertes par le Zeitraum.
--    Un LN de Zeitraum coche le LN sur CHACUNE de ces Schichten à l'acceptation.
-- ---------------------------------------------------------------------------
create table if not exists public.ln_schichten (
  ln_id      uuid not null references public.leistungsnachweise (id) on delete cascade,
  schicht_id uuid not null references public.schichten (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (ln_id, schicht_id)
);
create index if not exists ln_schichten_schicht_idx on public.ln_schichten (schicht_id);
comment on table public.ln_schichten is
  'Schichten couvertes par un LN de Leistungszeitraum (Baustellenbox). Écrite par RPC.';

-- ---------------------------------------------------------------------------
-- 4) Helper interne : (dé)coche le LN sur toutes les Schichten liées à un LN.
--    Sous josan.intern (comme ln_pruefen) → exempté du contrôle colonne par
--    colonne (ln_status n'appartient à aucun rôle applicatif).
-- ---------------------------------------------------------------------------
create or replace function public.ln_schichten_haken(p_ln_id uuid, p_wert text)
returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  perform set_config('josan.intern', 'on', true);
  update public.schichten s
    set ln_status = nullif(p_wert, '')
    where s.id in (select schicht_id from public.ln_schichten where ln_id = p_ln_id);
  get diagnostics v_n = row_count;
  perform set_config('josan.intern', '', true);
  return v_n;
end $$;

revoke execute on function public.ln_schichten_haken(uuid, text) from public;
grant execute on function public.ln_schichten_haken(uuid, text) to service_role;

-- Helper interne : (re)calcule ln_schichten = toutes les Schichten de la
-- Baustelle dans [von, bis]. Retourne le nombre de Schichten liées.
create or replace function public.ln_schichten_neu_berechnen(
  p_ln_id uuid, p_baustelle_id uuid, p_von date, p_bis date
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  delete from public.ln_schichten where ln_id = p_ln_id;
  insert into public.ln_schichten (ln_id, schicht_id)
    select p_ln_id, s.id
      from public.schichten s
      where s.baustelle_id = p_baustelle_id
        and s.datum between p_von and p_bis
        and s.status is distinct from 'storniert';
  get diagnostics v_n = row_count;
  return v_n;
end $$;

revoke execute on function public.ln_schichten_neu_berechnen(uuid, uuid, date, date) from public;
grant execute on function public.ln_schichten_neu_berechnen(uuid, uuid, date, date) to service_role;

-- ---------------------------------------------------------------------------
-- 5) ln_zeitraum_vorschlag(baustelle, von, bis) — crée/maj LE Vorschlag de la
--    Baustellenbox (1 LN par box). Idempotent au sens métier : s'il existe déjà
--    un LN de Zeitraum NON confirmé pour cette Baustelle, on met à jour sa
--    période au lieu d'en créer un second. Le span des Schichten couvertes est
--    recalculé. Le LN reste en 'angefordert' + zuordnung_typ='vorschlag' tant
--    que le LN-Manager n'a pas accepté (zuordnung_bestaetigt_am null).
-- ---------------------------------------------------------------------------
create or replace function public.ln_zeitraum_vorschlag(
  p_baustelle_id uuid,
  p_von          date,
  p_bis          date,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id  uuid;
  v_neu boolean := false;
  v_n   int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  -- 1 LN par Baustellenbox : réutilise le Vorschlag non confirmé s'il existe.
  select id into v_id
    from public.leistungsnachweise
    where baustelle_id = p_baustelle_id
      and schicht_id is null
      and zuordnung_bestaetigt_am is null
    order by created_at
    limit 1;

  if v_id is null then
    insert into public.leistungsnachweise
      (baustelle_id, schicht_id, status, von_datum, bis_datum, zuordnung_typ)
    values
      (p_baustelle_id, null, 'angefordert', p_von, p_bis, 'vorschlag')
    returning id into v_id;
    v_neu := true;
  else
    update public.leistungsnachweise
      set von_datum = p_von, bis_datum = p_bis, zuordnung_typ = 'vorschlag'
      where id = v_id;
  end if;

  v_n := public.ln_schichten_neu_berechnen(v_id, p_baustelle_id, p_von, p_bis);

  if p_request_id is not null then
    perform public.log_event(
      'rpc.ln_zeitraum_vorschlag', 'leistungsnachweise', v_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'von', p_von, 'bis', p_bis,
                         'anzahl_schichten', v_n, 'request_id', p_request_id),
      'rpc:ln_zeitraum_vorschlag:' || p_request_id
    );
  else
    perform public.log_event(
      'rpc.ln_zeitraum_vorschlag', 'leistungsnachweise', v_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'von', p_von, 'bis', p_bis, 'anzahl_schichten', v_n)
    );
  end if;

  return jsonb_build_object('ln_id', v_id, 'neu', v_neu, 'anzahl_schichten', v_n,
                            'von', p_von, 'bis', p_bis);
end $$;

grant execute on function public.ln_zeitraum_vorschlag(uuid, date, date, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) ln_zuordnung_bestaetigen(ln) — le LN-Manager accepte le Vorschlag : la
--    Zuordnung devient définitive (bestaetigt_von/am posés), le LN passe
--    'akzeptiert' et se coche sur TOUTES les Schichten du Zeitraum.
-- ---------------------------------------------------------------------------
create or replace function public.ln_zuordnung_bestaetigen(
  p_ln_id      uuid,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_n int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;
  if l.von_datum is null then
    raise exception 'LN % hat keinen Leistungszeitraum', p_ln_id;
  end if;
  if l.zuordnung_bestaetigt_am is not null then
    return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.ln_zuordnung_bestaetigen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', l.von_datum, 'bis', l.bis_datum, 'request_id', p_request_id),
      'rpc:ln_zuordnung_bestaetigen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'status', l.status);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zuordnung_bestaetigen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', l.von_datum, 'bis', l.bis_datum)
    );
  end if;

  update public.leistungsnachweise
    set status = 'akzeptiert',
        zuordnung_typ = coalesce(zuordnung_typ, 'vorschlag'),
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  -- Coche le LN sur TOUTES les Schichten couvertes par le Zeitraum (Wortlaut).
  v_n := public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'status', 'akzeptiert', 'anzahl_gecheckt', v_n);
end $$;

grant execute on function public.ln_zuordnung_bestaetigen(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 7) ln_zuordnung_manuell(ln, baustelle, von, bis) — le LN-Manager zuordnet
--    manuellement : ajuste la Baustelle et/ou la période, confirme d'emblée.
--    Les Schichten qui sortent du nouveau périmètre sont décochées, celles du
--    nouveau Zeitraum sont cochées.
-- ---------------------------------------------------------------------------
create or replace function public.ln_zuordnung_manuell(
  p_ln_id        uuid,
  p_baustelle_id uuid,
  p_von          date,
  p_bis          date,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_n int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.ln_zuordnung_manuell', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id,
                         'von', p_von, 'bis', p_bis, 'request_id', p_request_id),
      'rpc:ln_zuordnung_manuell:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zuordnung_manuell', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'von', p_von, 'bis', p_bis)
    );
  end if;

  -- Décoche l'ancien périmètre (Schichten qui vont être délinkées).
  perform public.ln_schichten_haken(p_ln_id, '');

  update public.leistungsnachweise
    set baustelle_id = p_baustelle_id,
        schicht_id = null,
        von_datum = p_von,
        bis_datum = p_bis,
        zuordnung_typ = 'manuell',
        status = 'akzeptiert',
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  v_n := public.ln_schichten_neu_berechnen(p_ln_id, p_baustelle_id, p_von, p_bis);
  perform public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'baustelle_id', p_baustelle_id, 'von', p_von, 'bis', p_bis,
                            'anzahl_gecheckt', v_n);
end $$;

grant execute on function public.ln_zuordnung_manuell(uuid, uuid, date, date, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 8) RLS ln_schichten — lecture par ln.select (direction/LN-Manager) ou par le
--    Sakra propriétaire du LN ; écriture par RPC uniquement (aucune policy write).
-- ---------------------------------------------------------------------------
alter table public.ln_schichten enable row level security;

drop policy if exists ln_schichten_select on public.ln_schichten;
create policy ln_schichten_select on public.ln_schichten
  for select to authenticated
  using (
    exists (
      select 1 from public.leistungsnachweise l
      where l.id = ln_id
        and (
          (select public.authorize('ln.select'))
          or l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
        )
    )
  );

grant select on public.ln_schichten to authenticated;
grant all on public.ln_schichten to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260717360000_ln_rechnung_zeitraum.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260717360000_ln_rechnung_zeitraum.sql — LN / Rechnung / Tankbeleg :
--   modèle Leistungszeitraum + Baustelle (multi-chantiers)
-- =============================================================================
-- Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md, ajouts 17.07.2026) — complète, ne
-- duplique pas, la 1re passe Zeitraum (…350000_p4korr_ln_zeitraum.sql) :
--
--   [LN — 3 sources] « Le LN es pris soit des SAkra , des mitarbeiter , soit le
--     LN manager peut lui meme l upload et le zuordnen a un chantier selon le
--     einsatzzeitraum » → quelle ∈ {sakra, mitarbeiter, ln_manager}.
--   [LN — Beleg + Zeitraum multi-Baustelle] « le LN manager recois un beleg il
--     doit aussi pouvoir l assigner a un baustelle..ou sil est deja assigné , il
--     peut prüfen … et au besoin reassigner a un nouveau chantier..il doit aussi
--     pouvoir einstellen le leistungzeitraum de ce LN et cela sera attribuer a
--     tout les chantier de ce LN » → un LN couvre PLUSIEURS Baustellen sur sa
--     période (many-to-many ln_baustellen) ; einstellen le Leistungszeitraum
--     rattache le LN à TOUTES les Baustellen dont un jour tombe dans [von,bis].
--   [Rechnung — même logique] « il doit pouvoir attribuer un Rechnung Nr a un
--     baustele..si le Rechnung a un Leistungszeitraum … le baustelle innerhalb
--     ce leistungszeitraum recevrons tous ce Rechnungsnummer » + « le
--     Rechnungsnummer est pris directement du ausgangstabelle » → rechnungen
--     porte un Leistungszeitraum (von/bis) et un drapeau source_ausgang +
--     ausgang_ref (la Nr vient de l'Ausgangstabelle, jamais saisie à la main) ;
--     rechnung_zeitraum_zuordnen distribue la Nr à toutes les Baustellen de la
--     période.
--   [Tankbeleg] « le tankbeleg doit aussi etre attribuer a un baustelleksten..
--     plusieurs tankbeleg peuvent etre egalement assigné a un meme
--     baustellekasten avec une note explicative » → tankbelege.baustelle_id
--     (nullable) + note ; 1 Baustelle ← n Tankbelege ; assignation par le
--     LN-Manager (« les tankbeleg sont recu par le LN management », §12).
--
-- Réutilisations (pas de duplication) :
--   · rechnung_zuordnungen (…300000) EST la table « rechnung_baustellen »
--     demandée : (rechnung_id, baustelle_id, typ auto_vorschlag/manuell,
--     bestaetigt_von/am). On ne recrée pas de table ; on l'alimente par les
--     nouveaux RPC Zeitraum/direct.
--   · ln_schichten (…350000) reste la liaison fine LN↔Schichten qui porte la
--     coche ln_status='X' ; ln_baustellen (ci-dessous) est la vue Baustelle du
--     même périmètre (dérivée du Zeitraum), demandée explicitement.
--   · ln_neu_zuordnen (…300001) : CREATE OR REPLACE pour tenir ln_baustellen
--     cohérente lors d'une réassignation manuelle (1 Baustelle).
--   · ln_schichten_haken / ln_zeitraum_vorschlag / ln_zuordnung_bestaetigen /
--     ln_zuordnung_manuell (…350000) restent valides — non touchés.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) LN — 3 sources : enum ln_quelle + colonne quelle.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.ln_quelle as enum (
  'sakra',       -- (a) fourni par le Sakra du chantier
  'mitarbeiter', -- (b) fourni par le Mitarbeiter
  'ln_manager'   -- (c) uploadé DIRECTEMENT par le LN-Manager (zugeordnet par Zeitraum)
);
exception when duplicate_object then null; end $$;

alter table public.leistungsnachweise
  add column if not exists quelle public.ln_quelle;

comment on column public.leistungsnachweise.quelle is
  'Origine du LN (§12) : sakra | mitarbeiter | ln_manager. NULL = LN « 1 Schicht » historique (source implicite = Sakra via sakra_mitarbeiter_id).';

-- Un LN uploadé/erfasst par le LN-Manager (source b/c) n'a pas encore de
-- Baustelle tant qu'il n'est pas zugeordnet par Einsatzzeitraum : baustelle_id
-- devient NULLABLE (schicht_id l'était déjà depuis …350000).
alter table public.leistungsnachweise alter column baustelle_id drop not null;
comment on column public.leistungsnachweise.baustelle_id is
  'Baustelle « principale » du LN (rétrocompat 1 Schicht). Un LN de Zeitraum couvre PLUSIEURS Baustellen via ln_baustellen ; NULL tant que non zugeordnet.';

-- ---------------------------------------------------------------------------
-- 2) ln_baustellen — liaison N:N LN ↔ Baustellen couvertes par le Zeitraum.
--    Un LN de Leistungszeitraum est rattaché à TOUTES les Baustellen dont un
--    jour tombe dans [von,bis]. Écrite par RPC (security definer) uniquement.
-- ---------------------------------------------------------------------------
create table if not exists public.ln_baustellen (
  ln_id        uuid not null references public.leistungsnachweise (id) on delete cascade,
  baustelle_id uuid not null references public.baustellen (id) on delete cascade,
  typ          public.ln_zuordnung_typ not null default 'manuell',  -- vorschlag | manuell
  created_at   timestamptz not null default now(),
  primary key (ln_id, baustelle_id)
);
create index if not exists ln_baustellen_baustelle_idx on public.ln_baustellen (baustelle_id);
comment on table public.ln_baustellen is
  'Baustellen couvertes par un LN de Leistungszeitraum (un LN → plusieurs Baustellen sur sa période). Écrite par RPC.';

-- ---------------------------------------------------------------------------
-- 3) Helper interne : (re)calcule ln_baustellen = Baustellen distinctes ayant
--    une Schicht non stornierte dans [von,bis]. Retourne le nombre de Baustellen.
-- ---------------------------------------------------------------------------
create or replace function public.ln_baustellen_neu_berechnen(
  p_ln_id uuid, p_von date, p_bis date, p_typ public.ln_zuordnung_typ default 'manuell'
) returns int
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_n int;
begin
  delete from public.ln_baustellen where ln_id = p_ln_id;
  insert into public.ln_baustellen (ln_id, baustelle_id, typ)
    select distinct p_ln_id, s.baustelle_id, p_typ
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert';
  get diagnostics v_n = row_count;
  return v_n;
end $$;

revoke execute on function public.ln_baustellen_neu_berechnen(uuid, date, date, public.ln_zuordnung_typ) from public;
grant execute on function public.ln_baustellen_neu_berechnen(uuid, date, date, public.ln_zuordnung_typ) to service_role;

-- ---------------------------------------------------------------------------
-- 4) ln_erfassen(quelle, datei, mitarbeiter?) — le LN-Manager enregistre un LN
--    reçu (des 3 sources) OU l'uploade lui-même. Crée un LN de Zeitraum « nu »
--    (schicht_id + baustelle_id NULL) qu'il zuordnet ensuite par Einsatzzeitraum.
--    datei fournie ⇒ 'eingereicht' (prêt à zuordnen) ; sinon 'angefordert'.
-- ---------------------------------------------------------------------------
create or replace function public.ln_erfassen(
  p_quelle        public.ln_quelle,
  p_datei_id      uuid default null,
  p_mitarbeiter_id uuid default null,
  p_request_id    text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_id     uuid;
  v_status public.ln_status;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;

  v_status := case when p_datei_id is not null then 'eingereicht' else 'angefordert' end;

  insert into public.leistungsnachweise
    (baustelle_id, schicht_id, sakra_mitarbeiter_id, datei_id, status, quelle, eingereicht_am)
  values
    (null, null, p_mitarbeiter_id, p_datei_id, v_status, p_quelle,
     case when p_datei_id is not null then now() else null end)
  returning id into v_id;

  if p_request_id is not null then
    perform public.log_event(
      'rpc.ln_erfassen', 'leistungsnachweise', v_id,
      jsonb_build_object('quelle', p_quelle, 'datei_id', p_datei_id,
                         'mitarbeiter_id', p_mitarbeiter_id, 'request_id', p_request_id),
      'rpc:ln_erfassen:' || p_request_id
    );
  else
    perform public.log_event(
      'rpc.ln_erfassen', 'leistungsnachweise', v_id,
      jsonb_build_object('quelle', p_quelle, 'datei_id', p_datei_id, 'mitarbeiter_id', p_mitarbeiter_id)
    );
  end if;

  return jsonb_build_object('ln_id', v_id, 'quelle', p_quelle, 'status', v_status);
end $$;

grant execute on function public.ln_erfassen(public.ln_quelle, uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) ln_zeitraum_zuordnen(ln, von, bis) — le LN-Manager EINSTELLT le
--    Leistungszeitraum d'un LN : il est attribué à TOUTES les Baustellen dont un
--    jour tombe dans [von,bis]. Recalcule ln_baustellen (Baustellen) et
--    ln_schichten (Schichten cochées), confirme la Zuordnung (manuell) et coche
--    ln_status='X' sur toutes les Schichten couvertes. Idempotent (request_id).
-- ---------------------------------------------------------------------------
create or replace function public.ln_zeitraum_zuordnen(
  p_ln_id      uuid,
  p_von        date,
  p_bis        date,
  p_request_id text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l          record;
  v_haupt    uuid;
  v_n_bau    int;
  v_n_schi   int;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.ln_zeitraum_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'request_id', p_request_id),
      'rpc:ln_zeitraum_zuordnen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_zeitraum_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('von', p_von, 'bis', p_bis)
    );
  end if;

  -- Décoche l'ancien périmètre (Schichten actuellement liées, ex. re-Zuordnung).
  perform public.ln_schichten_haken(p_ln_id, '');

  -- ln_schichten = toutes les Schichten (toutes Baustellen) dans [von,bis].
  delete from public.ln_schichten where ln_id = p_ln_id;
  insert into public.ln_schichten (ln_id, schicht_id)
    select p_ln_id, s.id
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert';
  get diagnostics v_n_schi = row_count;

  -- ln_baustellen = Baustellen distinctes de ce périmètre (attribution manuelle).
  v_n_bau := public.ln_baustellen_neu_berechnen(p_ln_id, p_von, p_bis, 'manuell');

  -- Baustelle « principale » (rétrocompat) = 1re Baustelle du périmètre.
  select baustelle_id into v_haupt
    from public.ln_baustellen where ln_id = p_ln_id
    order by baustelle_id limit 1;

  update public.leistungsnachweise
    set von_datum = p_von,
        bis_datum = p_bis,
        baustelle_id = coalesce(v_haupt, baustelle_id),
        zuordnung_typ = 'manuell',
        status = 'akzeptiert',
        zuordnung_bestaetigt_von = auth.uid(),
        zuordnung_bestaetigt_am = now(),
        geprueft_von = auth.uid(),
        geprueft_am = now()
    where id = p_ln_id;

  -- Coche le LN sur toutes les Schichten du Zeitraum (Wortlaut).
  perform public.ln_schichten_haken(p_ln_id, 'X');

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'von', p_von, 'bis', p_bis,
                            'anzahl_baustellen', v_n_bau, 'anzahl_schichten', v_n_schi);
end $$;

grant execute on function public.ln_zeitraum_zuordnen(uuid, date, date, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 6) ln_neu_zuordnen(ln, baustelle) — CREATE OR REPLACE : rattache un LN « juste
--    mais mal zugeordnet » à la bonne Baustelle (§14) ET tient ln_baustellen
--    cohérente (réassignation manuelle → 1 seule Baustelle). Signature et
--    contrat de retour inchangés (…300001) ; ajout du sync ln_baustellen.
-- ---------------------------------------------------------------------------
create or replace function public.ln_neu_zuordnen(
  p_ln_id       uuid,
  p_baustelle_id uuid,
  p_request_id  text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  l record;
  v_ev bigint;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into l from public.leistungsnachweise where id = p_ln_id for update;
  if not found then
    raise exception 'Leistungsnachweis % nicht gefunden', p_ln_id;
  end if;

  if p_request_id is not null then
    v_ev := public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id, 'request_id', p_request_id),
      'rpc:ln_neu_zuordnen:' || p_request_id
    );
    if v_ev is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'ln_id', p_ln_id, 'baustelle_id', l.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.ln_neu_zuordnen', 'leistungsnachweise', p_ln_id,
      jsonb_build_object('alte_baustelle', l.baustelle_id, 'neue_baustelle', p_baustelle_id)
    );
  end if;

  update public.leistungsnachweise set baustelle_id = p_baustelle_id where id = p_ln_id;

  -- Réassignation manuelle : ln_baustellen ne pointe plus que la bonne Baustelle.
  delete from public.ln_baustellen where ln_id = p_ln_id;
  insert into public.ln_baustellen (ln_id, baustelle_id, typ)
    values (p_ln_id, p_baustelle_id, 'manuell')
    on conflict do nothing;

  return jsonb_build_object('bereits_verarbeitet', false, 'ln_id', p_ln_id,
                            'alte_baustelle', l.baustelle_id, 'baustelle_id', p_baustelle_id);
end $$;

grant execute on function public.ln_neu_zuordnen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 7) Rechnung — Leistungszeitraum + provenance Ausgangstabelle.
--    von/bis = Leistungszeitraum ; source_ausgang = la Nr vient du tableau
--    Ausgangsrechnung (jamais saisie à la main) ; ausgang_ref = clé de la ligne
--    correspondante dans l'Ausgangstabelle.
-- ---------------------------------------------------------------------------
alter table public.rechnungen
  add column if not exists von_datum date,
  add column if not exists bis_datum date,
  add column if not exists source_ausgang boolean not null default false,
  add column if not exists ausgang_ref text;

comment on column public.rechnungen.von_datum is 'Début du Leistungszeitraum de la Rechnung (NULL = Rechnung 1 Baustelle).';
comment on column public.rechnungen.bis_datum is 'Fin du Leistungszeitraum (inclus).';
comment on column public.rechnungen.source_ausgang is
  'true = Rechnungsnummer reprise DIRECTEMENT de l''Ausgangstabelle (jamais saisie à la main, §13).';
comment on column public.rechnungen.ausgang_ref is
  'Référence/clé de la ligne dans le tableau Ausgangsrechnung d''où provient la Nr.';

-- Toute Rechnung détectée (quelle='import') provient de l'Ausgangstabelle.
update public.rechnungen set source_ausgang = true where quelle = 'import' and not source_ausgang;

-- ---------------------------------------------------------------------------
-- 8) rechnung_nr_zuordnen(rechnung, baustelle) — attribution DIRECTE d'une
--    Rechnungs-Nr à UNE Baustelle (confirmée d'emblée, posée par le LN-Manager).
--    La Nr elle-même provient de l'Ausgangstabelle (colonnes de la rechnungen).
--    Variante « 1 Baustelle » de rechnung_zeitraum_zuordnen.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_nr_zuordnen(
  p_rechnung_id  uuid,
  p_baustelle_id uuid,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r    record;
  v_id uuid;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into r from public.rechnungen where id = p_rechnung_id for update;
  if not found then
    raise exception 'Rechnung % nicht gefunden', p_rechnung_id;
  end if;
  if r.storno then
    raise exception 'Stornierte Rechnung kann nicht zugeordnet werden';
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.rechnung_nr_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'nummer', r.nummer, 'request_id', p_request_id),
      'rpc:rechnung_nr_zuordnen:' || p_request_id
    ) is null then
      select id into v_id from public.rechnung_zuordnungen
        where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id
        order by created_at desc limit 1;
      return jsonb_build_object('bereits_verarbeitet', true, 'zuordnung_id', v_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_nr_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'nummer', r.nummer)
    );
  end if;

  -- Dédup : pas de doublon (rechnung, baustelle).
  select id into v_id from public.rechnung_zuordnungen
    where rechnung_id = p_rechnung_id and baustelle_id = p_baustelle_id limit 1;
  if v_id is null then
    insert into public.rechnung_zuordnungen
      (rechnung_id, baustelle_id, typ, bestaetigt_von, bestaetigt_am, created_by)
    values
      (p_rechnung_id, p_baustelle_id, 'manuell', auth.uid(), now(), auth.uid())
    returning id into v_id;
  else
    update public.rechnung_zuordnungen
      set typ = 'manuell', bestaetigt_von = auth.uid(), bestaetigt_am = now()
      where id = v_id;
  end if;

  update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'zuordnung_id', v_id,
                            'rechnung_id', p_rechnung_id, 'nummer', r.nummer);
end $$;

grant execute on function public.rechnung_nr_zuordnen(uuid, uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 9) rechnung_zeitraum_zuordnen(rechnung, von, bis) — le LN-Manager saisit le
--    Einsatzzeitraum d'une Rechnung : TOUTES les Baustellen dont un jour tombe
--    dans [von,bis] reçoivent cette Rechnungs-Nr (une Zuordnung confirmée
--    manuell chacune). Pose le Leistungszeitraum sur la Rechnung. Idempotent.
-- ---------------------------------------------------------------------------
create or replace function public.rechnung_zeitraum_zuordnen(
  p_rechnung_id uuid,
  p_von         date,
  p_bis         date,
  p_request_id  text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_n      int := 0;
  b        record;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if p_von is null or p_bis is null or p_von > p_bis then
    raise exception 'Ungültiger Leistungszeitraum (% – %)', p_von, p_bis;
  end if;

  select * into r from public.rechnungen where id = p_rechnung_id for update;
  if not found then
    raise exception 'Rechnung % nicht gefunden', p_rechnung_id;
  end if;
  if r.storno then
    raise exception 'Stornierte Rechnung kann nicht zugeordnet werden';
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.rechnung_zeitraum_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'nummer', r.nummer, 'request_id', p_request_id),
      'rpc:rechnung_zeitraum_zuordnen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'rechnung_id', p_rechnung_id);
    end if;
  else
    perform public.log_event(
      'rpc.rechnung_zeitraum_zuordnen', 'rechnungen', p_rechnung_id,
      jsonb_build_object('von', p_von, 'bis', p_bis, 'nummer', r.nummer)
    );
  end if;

  update public.rechnungen set von_datum = p_von, bis_datum = p_bis where id = p_rechnung_id;

  -- Chaque Baustelle de la période reçoit la Rechnungs-Nr (dédupliqué).
  for b in
    select distinct s.baustelle_id
      from public.schichten s
      where s.datum between p_von and p_bis
        and s.status is distinct from 'storniert'
  loop
    if not exists (
      select 1 from public.rechnung_zuordnungen
      where rechnung_id = p_rechnung_id and baustelle_id = b.baustelle_id
    ) then
      insert into public.rechnung_zuordnungen
        (rechnung_id, baustelle_id, typ, bestaetigt_von, bestaetigt_am, created_by)
      values
        (p_rechnung_id, b.baustelle_id, 'manuell', auth.uid(), now(), auth.uid());
      v_n := v_n + 1;
    end if;
  end loop;

  if v_n > 0 then
    update public.rechnungen set status = 'zugeordnet' where id = p_rechnung_id;
  end if;

  return jsonb_build_object('bereits_verarbeitet', false, 'rechnung_id', p_rechnung_id,
                            'nummer', r.nummer, 'von', p_von, 'bis', p_bis, 'anzahl_baustellen', v_n);
end $$;

grant execute on function public.rechnung_zeitraum_zuordnen(uuid, date, date, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 10) Tankbeleg — attribuable à un Baustellenkasten (+ note). 1 Baustelle ← n
--     Tankbelege (baustelle_id nullable, PAS d'unicité). Reçu et attribué par le
--     LN-Manager (§12).
-- ---------------------------------------------------------------------------
alter table public.tankbelege
  add column if not exists baustelle_id uuid references public.baustellen (id),
  add column if not exists note text;

create index if not exists tankbelege_baustelle_idx on public.tankbelege (baustelle_id);
comment on column public.tankbelege.baustelle_id is
  'Baustellenkasten auquel ce Tankbeleg est attribué (§12). Plusieurs Tankbelege → une même Baustelle.';
comment on column public.tankbelege.note is
  'Note explicative de l''attribution (Wortlaut : « avec une note explicative »).';

-- ---------------------------------------------------------------------------
-- 11) tankbeleg_baustelle_zuordnen(tankbeleg, baustelle, note) — le LN-Manager
--     attribue un Tankbeleg reçu à un Baustellenkasten avec une note. Ré-appel =
--     réattribution (note mise à jour). Idempotent (request_id).
-- ---------------------------------------------------------------------------
create or replace function public.tankbeleg_baustelle_zuordnen(
  p_tankbeleg_id uuid,
  p_baustelle_id uuid,
  p_note         text default null,
  p_request_id   text default null
) returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  t record;
begin
  if not public.authorize('ln.bearbeiten') then
    raise exception 'Keine Berechtigung (ln.bearbeiten)' using errcode = '42501';
  end if;
  if not exists (select 1 from public.baustellen where id = p_baustelle_id) then
    raise exception 'Baustelle % nicht gefunden', p_baustelle_id;
  end if;

  select * into t from public.tankbelege where id = p_tankbeleg_id for update;
  if not found then
    raise exception 'Tankbeleg % nicht gefunden', p_tankbeleg_id;
  end if;

  if p_request_id is not null then
    if public.log_event(
      'rpc.tankbeleg_baustelle_zuordnen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'note', p_note, 'request_id', p_request_id),
      'rpc:tankbeleg_baustelle_zuordnen:' || p_request_id
    ) is null then
      return jsonb_build_object('bereits_verarbeitet', true, 'tankbeleg_id', p_tankbeleg_id, 'baustelle_id', t.baustelle_id);
    end if;
  else
    perform public.log_event(
      'rpc.tankbeleg_baustelle_zuordnen', 'tankbelege', p_tankbeleg_id,
      jsonb_build_object('baustelle_id', p_baustelle_id, 'note', p_note)
    );
  end if;

  update public.tankbelege
    set baustelle_id = p_baustelle_id, note = p_note
    where id = p_tankbeleg_id;

  return jsonb_build_object('bereits_verarbeitet', false, 'tankbeleg_id', p_tankbeleg_id,
                            'baustelle_id', p_baustelle_id);
end $$;

grant execute on function public.tankbeleg_baustelle_zuordnen(uuid, uuid, text, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 12) RLS.
--   · ln_baustellen : lecture par ln.select (direction/LN-Manager) ou par le
--     Sakra propriétaire du LN ; écriture par RPC uniquement.
--   · tankbelege : le LN-Manager (ln.select) doit LIRE les Tankbelege reçus pour
--     les attribuer — policy SELECT additionnelle (permissive, OR avec l'existante).
-- ---------------------------------------------------------------------------
alter table public.ln_baustellen enable row level security;

drop policy if exists ln_baustellen_select on public.ln_baustellen;
create policy ln_baustellen_select on public.ln_baustellen
  for select to authenticated
  using (
    exists (
      select 1 from public.leistungsnachweise l
      where l.id = ln_id
        and (
          (select public.authorize('ln.select'))
          or l.sakra_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
        )
    )
  );

grant select on public.ln_baustellen to authenticated;
grant all on public.ln_baustellen to service_role;

-- Le LN-Manager reçoit et gère les Tankbelege (§12) → lecture par ln.select.
drop policy if exists tankbelege_ln_select on public.tankbelege;
create policy tankbelege_ln_select on public.tankbelege
  for select to authenticated
  using ((select public.authorize('ln.select')));

-- >>>>>>>>>>>>>>>>>>>> 20260718400000_p5_dokumente_kosten_notation_todos.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260718400000_p5_dokumente_kosten_notation_todos.sql — P5 : socle données
-- Verwaltung / Teamleiter / Fuhrpark + gate DSGVO
-- =============================================================================
-- PLAN-V2.md §2.5 (registre documentaire, coûts manuels), §2.6 (notation,
-- Stellungnahme), §2.7 (todos), §3.4/§3.5 (DSGVO : note invisible au MA, docs
-- médicaux à accès loggé, export Art. 15) et Wortlaut (décisions 18.07 : les 3
-- nouveaux profils = Teamleiter/Verwaltung/Fuhrpark ; la Verwaltung saisit les
-- coûts qui remontent au Statistiker ; todos 3 sources + Organisation
-- vorgeschlagen + retour demandeur + überwachung ; blocage planbar J-30/J-7).
--
-- Convention (mêmes que P1) : id uuid pk gen_random_uuid(), created_at/updated_at
-- (trigger trg_90), created_by → profiles, audit trg_99, RLS deny by default,
-- écritures métier sensibles via RPC security definer, event_log dans la même
-- transaction. PGlite (CI) : pas de pg_cron/pg_net — les scans sont des RPC
-- appelées par le test (et par pg_cron au staging).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Enums métier (§2.5–§2.7).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.dokument_kategorie as enum (
  'schein',        -- Führungs-/Sachkundeschein
  'pruefung',      -- Prüfungsnachweis
  'medizinisch',   -- Art. 9 DSGVO — accès restreint + loggé
  'vertrag',
  'aufenthalt_arbeit', -- Aufenthaltstitel und Arbeitserlaubnis
  'psa_quittung',  -- quittance PSA (migration state:psaq)
  'sonstiges'
);
exception when duplicate_object then null; end $$;

-- Statut dérivé d'un ma_dokument (snapshot posé par trigger + rafraîchi par le
-- scan dokumente_ablauf_pruefen ; recalcul live via dokument_status_wert()).
do $$ begin
create type public.dokument_status as enum (
  'unbefristet',   -- pas d'ablauf_am
  'gueltig',
  'laeuft_ab',     -- dans la fenêtre d'alerte (warnung_tage, def. {30,7})
  'abgelaufen'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kosten_kategorie as enum (
  'steuern',       -- Kfz-Steuer & co
  'psa_kleidung',
  'verpflegung',
  'ausbildung',
  'leasing',
  'frei'           -- catégorie libre (kategorie_frei renseigne le libellé)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.kosten_verteilung as enum (
  'direkt',        -- imputé à la baustelle_id (ou global si null)
  'pro_kopf_tag',  -- pauschalisé/redistribué (clé par défaut, §2.9)
  'umsatzanteil'
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.bewertung_quelle as enum (
  'stellungnahme',
  'ln_ablehnung',
  'bestaetigungs_quote',
  'puenktlichkeit',  -- alimentée par checkins (§2.6)
  'manuell'          -- note manuelle de la direction
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.stellungnahme_status as enum ('offen', 'erledigt');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.todo_status as enum ('offen', 'in_arbeit', 'erledigt', 'verworfen');
exception when duplicate_object then null; end $$;

-- 3 sources d'une tâche (Wortlaut 18.07) : recensée par le système, assignée par
-- GF/Teamleiter, ajoutée par le profil lui-même.
do $$ begin
create type public.todo_quelle as enum ('auto_vorschlag', 'zugewiesen', 'selbst');
exception when duplicate_object then null; end $$;

-- Cycle « Organisation » d'une tâche assignée : le profil propose une
-- organisation (deadline) que le demandeur (GF/Teamleiter) suit et accepte.
do $$ begin
create type public.todo_organisation_status as enum ('vorgeschlagen', 'akzeptiert');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.sonstiger_antrag_typ as enum ('tausch', 'vorschuss');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 1) dokument_typen — catalogue des types de documents (§2.5).
--    voraussetzung_fuer_funktionen : un type dont le tableau chevauche les
--    funktionen d'un MA est une VORAUSSETZUNG pour lui (expiré → non planbar).
--    warnung_tage : jours d'alerte avant expiration (J-30/J-7 par défaut).
--    retention_tage : rétention DSGVO après austritt (purge cron staging).
-- ---------------------------------------------------------------------------
create table if not exists public.dokument_typen (
  id                          uuid primary key default gen_random_uuid(),
  name                        text not null,
  kategorie                   public.dokument_kategorie not null default 'sonstiges',
  voraussetzung_fuer_funktionen text[] not null default '{}',
  warnung_tage                int[]  not null default '{30,7}',
  retention_tage              int,                 -- null = pas de purge automatique
  aktiv                       boolean not null default true,
  source_key                  text unique,
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now(),
  created_by                  uuid references public.profiles (id)
);
comment on table public.dokument_typen is
  'Types de documents MA (§2.5). Un type Voraussetzung expiré rend le MA non planbar. warnung_tage = alertes J-30/J-7.';

-- ---------------------------------------------------------------------------
-- 2) ma_dokumente — documents d'un Mitarbeiter (§2.5). status = snapshot dérivé
--    de ablauf_am (trigger trg_05 + scan). medizinisch : RLS restreinte + accès
--    fichier via RPC loggé (§3.5, Art. 9 DSGVO).
-- ---------------------------------------------------------------------------
create table if not exists public.ma_dokumente (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  typ_id         uuid not null references public.dokument_typen (id),
  datei_id       uuid references public.dateien (id),   -- le fichier lui-même
  ausgestellt_am date,
  ablauf_am      date,                                  -- null = unbefristet
  status         public.dokument_status not null default 'unbefristet',
  notiz          text,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id),
  deleted_at     timestamptz
);
create index if not exists ma_dokumente_ma_idx  on public.ma_dokumente (mitarbeiter_id);
create index if not exists ma_dokumente_typ_idx on public.ma_dokumente (typ_id);
create index if not exists ma_dokumente_ablauf_idx on public.ma_dokumente (ablauf_am) where deleted_at is null;
comment on table public.ma_dokumente is
  'Documents administratifs d''un MA (§2.5). status dérivé de ablauf_am. Kategorie medizinisch : accès loggé via dokument_medizinisch_oeffnen (DSGVO).';

-- Statut live d'un document depuis son ablauf_am + la fenêtre d'alerte.
create or replace function public.dokument_status_wert(p_ablauf date, p_warnung int[])
returns public.dokument_status
language plpgsql stable
as $$
declare
  v_tage int;
  v_max  int;
begin
  if p_ablauf is null then
    return 'unbefristet';
  end if;
  v_tage := p_ablauf - current_date;
  if v_tage < 0 then
    return 'abgelaufen';
  end if;
  select coalesce(max(w), 0) into v_max from unnest(coalesce(p_warnung, '{}'::int[])) as w;
  if v_tage <= v_max then
    return 'laeuft_ab';
  end if;
  return 'gueltig';
end $$;
grant execute on function public.dokument_status_wert(date, int[]) to authenticated, service_role;

-- Un document est-il de catégorie medizinisch ? (helper des policies RLS.)
create or replace function public.dokument_ist_medizinisch(p_typ uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.dokument_typen t
    where t.id = p_typ and t.kategorie = 'medizinisch'
  )
$$;
grant execute on function public.dokument_ist_medizinisch(uuid) to authenticated, service_role;

-- trg_05 : pose le status dérivé à l'écriture (snapshot).
create or replace function public.ma_dokument_status_setzen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_warnung int[];
begin
  select warnung_tage into v_warnung from public.dokument_typen where id = new.typ_id;
  new.status := public.dokument_status_wert(new.ablauf_am, v_warnung);
  return new;
end $$;

drop trigger if exists trg_05_status on public.ma_dokumente;
create trigger trg_05_status before insert or update on public.ma_dokumente
  for each row execute function public.ma_dokument_status_setzen();

-- ---------------------------------------------------------------------------
-- 3) planbar : un document Voraussetzung EXPIRÉ rend le MA non planbar
--    (Wortlaut §5). mitarbeiter_planbar_setzen recalcule et, au passage
--    planbar true→false, notifie Einsatzleiter + Verwaltung + pose un todo auto.
-- ---------------------------------------------------------------------------
create or replace function public.mitarbeiter_planbar_setzen(p_ma uuid)
returns boolean
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_alt boolean;
  v_neu boolean;
begin
  select planbar into v_alt from public.mitarbeiter where id = p_ma;
  if v_alt is null then
    return null;  -- MA inconnu
  end if;

  -- Bloquant = au moins un document Voraussetzung (type dont les funktionen
  -- chevauchent celles du MA) dont l'ablauf_am est passé.
  select not exists (
    select 1
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    join public.mitarbeiter m    on m.id = d.mitarbeiter_id
    where d.mitarbeiter_id = p_ma
      and d.deleted_at is null
      and array_length(t.voraussetzung_fuer_funktionen, 1) is not null
      and t.voraussetzung_fuer_funktionen && m.funktionen
      and d.ablauf_am is not null
      and d.ablauf_am < current_date
  ) into v_neu;

  if v_neu is distinct from v_alt then
    update public.mitarbeiter set planbar = v_neu where id = p_ma;
    if not v_neu then
      perform public.benachrichtige_rolle('einsatzleiter', 'dokument_planbar', 'kritisch',
        'Mitarbeiter nicht planbar', 'Ein Voraussetzungs-Dokument ist abgelaufen — vor Planung erneuern.',
        'mitarbeiter', p_ma);
      perform public.benachrichtige_rolle('verwaltung', 'dokument_planbar', 'wichtig',
        'Dokument abgelaufen — Mitarbeiter gesperrt', 'Bitte Voraussetzungs-Dokument aktualisieren.',
        'mitarbeiter', p_ma);
      insert into public.todos (besitzer_rolle, titel, beschreibung, quelle, ref_tabelle, ref_id, prioritaet)
      values ('verwaltung', 'Voraussetzungs-Dokument erneuern',
              'Mitarbeiter ist gesperrt (planbar=false) bis das Dokument erneuert ist.',
              'auto_vorschlag', 'mitarbeiter', p_ma, 'kritisch');
      perform public.log_event('mitarbeiter.planbar_gesperrt', 'mitarbeiter', p_ma,
        jsonb_build_object('grund', 'voraussetzung_abgelaufen'));
    else
      perform public.log_event('mitarbeiter.planbar_frei', 'mitarbeiter', p_ma, '{}'::jsonb);
    end if;
  end if;
  return v_neu;
end $$;
revoke execute on function public.mitarbeiter_planbar_setzen(uuid) from public;
grant execute on function public.mitarbeiter_planbar_setzen(uuid) to service_role;

-- Trigger : toute écriture d'un ma_dokument réévalue le planbar du MA concerné.
create or replace function public.ma_dokument_planbar_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    perform public.mitarbeiter_planbar_setzen(old.mitarbeiter_id);
    return old;
  end if;
  perform public.mitarbeiter_planbar_setzen(new.mitarbeiter_id);
  if tg_op = 'UPDATE' and new.mitarbeiter_id is distinct from old.mitarbeiter_id then
    perform public.mitarbeiter_planbar_setzen(old.mitarbeiter_id);
  end if;
  return new;
end $$;

drop trigger if exists trg_60_planbar on public.ma_dokumente;
create trigger trg_60_planbar after insert or update or delete on public.ma_dokumente
  for each row execute function public.ma_dokument_planbar_sync();

-- ---------------------------------------------------------------------------
-- 4) schulungen — formations (§2.5). Les kosten remontent au Statistiker.
-- ---------------------------------------------------------------------------
create table if not exists public.schulungen (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null,
  thema          text not null,
  datum          date,
  ablauf_am      date,
  kosten         numeric not null default 0,
  datei_id       uuid references public.dateien (id),
  notiz          text,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists schulungen_ma_idx on public.schulungen (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 5) kosten_positionen — coûts manuels (§2.5, correction N2 : la Verwaltung
--    saisit les catégories standard, le Statistiker consolide et peut aussi en
--    erfassen — il reste flexible avec des catégories libres). Source de la
--    colonne « sonstige » d'agg_kosten_baustelle (P7).
-- ---------------------------------------------------------------------------
create table if not exists public.kosten_positionen (
  id               uuid primary key default gen_random_uuid(),
  kategorie        public.kosten_kategorie not null,
  kategorie_frei   text,                    -- obligatoire ssi kategorie='frei'
  bezeichnung      text,
  betrag           numeric not null,
  datum            date not null default current_date,
  baustelle_id     uuid references public.baustellen (id) on delete set null,   -- null = global
  mitarbeiter_id   uuid references public.mitarbeiter (id) on delete set null,
  verteilungsregel public.kosten_verteilung not null default 'direkt',
  datei_id         uuid references public.dateien (id),
  ma_dokument_id   uuid references public.ma_dokumente (id) on delete set null, -- quittance PSA migrée
  erstellt_von     uuid references public.profiles (id),
  erstellt_rolle   text,                    -- claim user_role au moment de la saisie
  source_key       text unique,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint kosten_frei_label check (kategorie <> 'frei' or (kategorie_frei is not null and kategorie_frei <> ''))
);
create index if not exists kosten_positionen_baustelle_idx on public.kosten_positionen (baustelle_id);
create index if not exists kosten_positionen_datum_idx on public.kosten_positionen (datum);
comment on table public.kosten_positionen is
  'Coûts manuels (§2.5). Verwaltung saisit steuern/psa_kleidung/verpflegung/ausbildung/leasing ; Statistiker consolide + catégories libres (frei).';

-- Renseigne erstellt_von / erstellt_rolle côté serveur (traçabilité N2).
create or replace function public.kosten_position_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.erstellt_von   := coalesce(new.erstellt_von, auth.uid());
    new.erstellt_rolle := coalesce(new.erstellt_rolle, public.jwt_rolle());
  end if;
  return new;
end $$;

drop trigger if exists trg_05_basis on public.kosten_positionen;
create trigger trg_05_basis before insert on public.kosten_positionen
  for each row execute function public.kosten_position_basis();

-- ---------------------------------------------------------------------------
-- 6) ma_bewertung_ereignisse + recalcul de mitarbeiter.zuverlaessigkeit (§2.6).
--    Note = somme pondérée simple (transparence Art. 22 DSGVO) : Startwert
--    (app_config zuverlaessigkeit_start, def. 100) + Σ delta, borné [0,100].
-- ---------------------------------------------------------------------------
create table if not exists public.ma_bewertung_ereignisse (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid not null references public.mitarbeiter (id) on delete cascade,
  quelle         public.bewertung_quelle not null,
  delta          numeric not null default 0,
  ref_tabelle    text,
  ref_id         uuid,
  notiz          text,
  erstellt_von   uuid references public.profiles (id),
  created_at     timestamptz not null default now()
);
create index if not exists ma_bewertung_ma_idx on public.ma_bewertung_ereignisse (mitarbeiter_id);

create or replace function public.zuverlaessigkeit_neu(p_ma uuid)
returns void
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_start numeric;
  v_wert  numeric;
begin
  select coalesce((select (value #>> '{}')::numeric from public.app_config where key = 'zuverlaessigkeit_start'), 100)
    into v_start;
  select v_start + coalesce(sum(delta), 0) into v_wert
    from public.ma_bewertung_ereignisse where mitarbeiter_id = p_ma;
  v_wert := greatest(0, least(100, v_wert));
  update public.mitarbeiter set zuverlaessigkeit = v_wert where id = p_ma;
end $$;
revoke execute on function public.zuverlaessigkeit_neu(uuid) from public;
grant execute on function public.zuverlaessigkeit_neu(uuid) to service_role;

create or replace function public.ma_bewertung_recalc()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if tg_op = 'DELETE' then
    perform public.zuverlaessigkeit_neu(old.mitarbeiter_id);
    return old;
  end if;
  perform public.zuverlaessigkeit_neu(new.mitarbeiter_id);
  if tg_op = 'UPDATE' and new.mitarbeiter_id is distinct from old.mitarbeiter_id then
    perform public.zuverlaessigkeit_neu(old.mitarbeiter_id);
  end if;
  return new;
end $$;

drop trigger if exists trg_50_recalc on public.ma_bewertung_ereignisse;
create trigger trg_50_recalc after insert or update or delete on public.ma_bewertung_ereignisse
  for each row execute function public.ma_bewertung_recalc();

-- ---------------------------------------------------------------------------
-- 7) stellungnahmen + verursacher (§2.6). Le trigger stellungnahme_aktiv tient
--    baustellen.stellungnahme_aktiv à jour (bandeau à la planification). Ajouter
--    un verursacher crée automatiquement un ma_bewertung_ereignis négatif.
-- ---------------------------------------------------------------------------
create table if not exists public.stellungnahmen (
  id            uuid primary key default gen_random_uuid(),
  baustelle_id  uuid not null references public.baustellen (id) on delete cascade,
  schicht_id    uuid references public.schichten (id) on delete set null,
  betreff       text not null,
  text          text,
  status        public.stellungnahme_status not null default 'offen',
  erstellt_von  uuid references public.profiles (id),
  erledigt_von  uuid references public.profiles (id),
  erledigt_am   timestamptz,
  source_key    text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index if not exists stellungnahmen_baustelle_idx on public.stellungnahmen (baustelle_id);

create table if not exists public.stellungnahme_verursacher (
  stellungnahme_id uuid not null references public.stellungnahmen (id) on delete cascade,
  mitarbeiter_id   uuid not null references public.mitarbeiter (id) on delete cascade,
  created_at       timestamptz not null default now(),
  primary key (stellungnahme_id, mitarbeiter_id)
);

-- baustellen.stellungnahme_aktiv = true ssi il reste une Stellungnahme 'offen'.
create or replace function public.stellungnahme_aktiv_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_bs uuid;
begin
  v_bs := coalesce(new.baustelle_id, old.baustelle_id);
  update public.baustellen b
    set stellungnahme_aktiv = exists (
      select 1 from public.stellungnahmen s
      where s.baustelle_id = v_bs and s.status = 'offen'
    )
  where b.id = v_bs;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

drop trigger if exists trg_60_stell_aktiv on public.stellungnahmen;
create trigger trg_60_stell_aktiv after insert or update or delete on public.stellungnahmen
  for each row execute function public.stellungnahme_aktiv_sync();

-- Ajout d'un verursacher → ma_bewertung_ereignis (quelle stellungnahme, delta
-- négatif configurable) qui abaisse la note du MA fautif (§2.6).
create or replace function public.stellungnahme_verursacher_bewertung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_delta numeric;
begin
  select coalesce((select (value #>> '{}')::numeric from public.app_config where key = 'bewertung_delta_stellungnahme'), -5)
    into v_delta;
  insert into public.ma_bewertung_ereignisse (mitarbeiter_id, quelle, delta, ref_tabelle, ref_id, notiz)
  values (new.mitarbeiter_id, 'stellungnahme', v_delta, 'stellungnahmen', new.stellungnahme_id, 'Verursacher einer Stellungnahme');
  return new;
end $$;

drop trigger if exists trg_50_verursacher_bewertung on public.stellungnahme_verursacher;
create trigger trg_50_verursacher_bewertung after insert on public.stellungnahme_verursacher
  for each row execute function public.stellungnahme_verursacher_bewertung();

-- ---------------------------------------------------------------------------
-- 8) todos (§2.7, Wortlaut 18.07). 3 sources ; besitzer_id (compte) OU
--    besitzer_rolle (todo auto proposé à un rôle) — CHECK au moins un des deux.
--    Cycle Organisation : le propriétaire propose (organisation_status
--    'vorgeschlagen' + deadline) → retour au demandeur (trigger) → 'akzeptiert'.
-- ---------------------------------------------------------------------------
create table if not exists public.todos (
  id                   uuid primary key default gen_random_uuid(),
  besitzer_id          uuid references public.profiles (id) on delete cascade,
  besitzer_rolle       public.rolle,                 -- todo auto/role-ciblé non encore repris
  titel                text not null,
  beschreibung         text,
  prioritaet           public.notification_prioritaet not null default 'wichtig',
  deadline             timestamptz,
  status               public.todo_status not null default 'offen',
  quelle               public.todo_quelle not null default 'selbst',
  zugewiesen_von       uuid references public.profiles (id),
  organisation_status  public.todo_organisation_status,
  organisation_deadline timestamptz,
  ref_tabelle          text,
  ref_id               uuid,
  erledigt_am          timestamptz,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint todo_besitzer_min check (besitzer_id is not null or besitzer_rolle is not null)
);
create index if not exists todos_besitzer_idx on public.todos (besitzer_id) where besitzer_id is not null;
create index if not exists todos_besitzer_rolle_idx on public.todos (besitzer_rolle) where besitzer_rolle is not null;
comment on table public.todos is
  'Tâches (§2.7). quelle auto_vorschlag (système) / zugewiesen (GF/Teamleiter) / selbst. Überwachung : todos.uebersicht (GF/Teamleiter/Admin).';

-- Retour au demandeur : le propriétaire propose une organisation OU clôt la
-- tâche → notifie le zugewiesen_von (überwachung de l'avancée, Wortlaut 18.07).
create or replace function public.todo_rueckmeldung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.zugewiesen_von is null then
    return new;
  end if;
  if new.organisation_status = 'vorgeschlagen'
     and old.organisation_status is distinct from 'vorgeschlagen' then
    perform public.benachrichtige_profil(new.zugewiesen_von, 'todo_organisation', 'info',
      'Organisation vorgeschlagen', new.titel, 'todos', new.id);
    perform public.log_event('todo.organisation_vorgeschlagen', 'todos', new.id,
      jsonb_build_object('organisation_deadline', new.organisation_deadline));
  end if;
  if new.status = 'erledigt' and old.status is distinct from 'erledigt' then
    perform public.benachrichtige_profil(new.zugewiesen_von, 'todo_erledigt', 'info',
      'Aufgabe erledigt', new.titel, 'todos', new.id);
    perform public.log_event('todo.erledigt', 'todos', new.id, '{}'::jsonb);
  end if;
  return new;
end $$;

drop trigger if exists trg_60_rueckmeldung on public.todos;
create trigger trg_60_rueckmeldung after update on public.todos
  for each row execute function public.todo_rueckmeldung();

-- Notification à la personne assignée quand une tâche lui est confiée.
create or replace function public.todo_zuweisung_melden()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.quelle = 'zugewiesen' and new.besitzer_id is not null then
    perform public.benachrichtige_profil(new.besitzer_id, 'todo_zugewiesen', 'wichtig',
      'Neue Aufgabe zugewiesen', new.titel, 'todos', new.id);
  end if;
  return new;
end $$;

drop trigger if exists trg_60_zuweisung on public.todos;
create trigger trg_60_zuweisung after insert on public.todos
  for each row execute function public.todo_zuweisung_melden();

-- ---------------------------------------------------------------------------
-- 9) sonstige_antraege — Tausch / Vorschuss (§7 menus MA). Réutilise
--    presence_status (beantragt/genehmigt/abgelehnt). Upload universel datei_id.
-- ---------------------------------------------------------------------------
create table if not exists public.sonstige_antraege (
  id                 uuid primary key default gen_random_uuid(),
  mitarbeiter_id     uuid not null references public.mitarbeiter (id) on delete cascade,
  typ                public.sonstiger_antrag_typ not null,
  betrag             numeric,                 -- Vorschuss : montant demandé
  schicht_id         uuid references public.schichten (id) on delete set null,   -- Tausch : Schicht concerné
  ziel_mitarbeiter_id uuid references public.mitarbeiter (id) on delete set null, -- Tausch : partenaire
  grund              text,
  status             public.presence_status not null default 'beantragt',
  bearbeitet_von     uuid references public.profiles (id),
  bearbeitung_notiz  text,                    -- documentation à l'acceptation (§11)
  datei_id           uuid references public.dateien (id),
  source_key         text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint sonstiger_vorschuss_betrag check (typ <> 'vorschuss' or betrag is not null)
);
create index if not exists sonstige_antraege_ma_idx on public.sonstige_antraege (mitarbeiter_id);

-- ---------------------------------------------------------------------------
-- 10) Scan périodique : dokumente_ablauf_pruefen (pg_cron au staging, appel
--     manuel/test ici). Rafraîchit le status de tous les documents, réévalue le
--     planbar, et émet les alertes J-30/J-7 (idempotentes par doc + palier).
-- ---------------------------------------------------------------------------
create or replace function public.dokumente_ablauf_pruefen()
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  r        record;
  v_tage   int;
  w        int;
  v_alerts int := 0;
  v_ev     bigint;
begin
  for r in
    select d.id, d.mitarbeiter_id, d.ablauf_am, d.typ_id, t.warnung_tage, t.name as typ_name
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.deleted_at is null
  loop
    -- 1) Rafraîchir le snapshot du status (le temps a pu passer).
    update public.ma_dokumente
      set status = public.dokument_status_wert(r.ablauf_am, r.warnung_tage)
      where id = r.id
        and status is distinct from public.dokument_status_wert(r.ablauf_am, r.warnung_tage);

    if r.ablauf_am is null then
      continue;
    end if;
    v_tage := r.ablauf_am - current_date;

    -- 2) Alertes J-30 / J-7 (chaque palier une seule fois par document).
    for w in select unnest(r.warnung_tage) loop
      if v_tage = w then
        v_ev := public.log_event('dokument.ablauf_warnung', 'ma_dokumente', r.id,
          jsonb_build_object('tage', w, 'ablauf_am', r.ablauf_am),
          'dokument_warnung:' || r.id::text || ':' || w::text);
        if v_ev is not null then   -- pas déjà émis
          insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, stufe, eskalation_rolle)
          values ('dokument_ablauf', 'ma_dokumente', r.id, r.ablauf_am::timestamptz,
                  case when w >= 30 then 1 else 2 end, 'teamleiter');
          perform public.benachrichtige_rolle('verwaltung', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          perform public.benachrichtige_rolle('einsatzleiter', 'dokument_ablauf', 'wichtig',
            'Dokument läuft ab', r.typ_name || ' läuft in ' || w || ' Tagen ab.',
            'ma_dokumente', r.id);
          v_alerts := v_alerts + 1;
        end if;
      end if;
    end loop;

    -- 3) Réévaluer le planbar (couvre le cas « expiré par écoulement du temps »).
    perform public.mitarbeiter_planbar_setzen(r.mitarbeiter_id);
  end loop;

  return jsonb_build_object('alerts', v_alerts);
end $$;
revoke execute on function public.dokumente_ablauf_pruefen() from public;
grant execute on function public.dokumente_ablauf_pruefen() to service_role;

-- pg_cron : scan quotidien — activé au staging (PGlite n'a pas pg_cron).
do $$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('dokumente-ablauf', '0 6 * * *',
      $job$ select public.dokumente_ablauf_pruefen() $job$);
  else
    raise notice 'pg_cron absent — job "dokumente-ablauf" à activer au staging/prod.';
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 11) DSGVO (§3.5). (a) La note (zuverlaessigkeit) devient INVISIBLE au MA et
--     aux profils non habilités : on retire le SELECT au niveau colonne pour
--     authenticated (le grant table-level de P1 est remplacé par un grant
--     colonne par colonne, zuverlaessigkeit exclue) et on l'expose uniquement
--     via la vue mitarbeiter_bewertung (authorize('bewertung.select')).
-- ---------------------------------------------------------------------------
revoke select on public.mitarbeiter from authenticated;
grant select (
  id, name, tel, email, start_adresse, geo, funktionen, eintritt, austritt,
  aktiv, planbar, quelle, migration_status, source_key, created_at, updated_at,
  created_by, deleted_at
) on public.mitarbeiter to authenticated;

-- Vue note : réservée à einsatzleiter/teamleiter/GF/admin (§3.4). Vue « definer »
-- (owner postgres) : lit zuverlaessigkeit malgré le revoke ; le WHERE authorize
-- fait autorité (0 ligne pour les autres, dont le MA et la Verwaltung).
create or replace view public.mitarbeiter_bewertung
with (security_barrier = true) as
select m.id, m.name, m.zuverlaessigkeit, m.funktionen, m.aktiv
from public.mitarbeiter m
where m.deleted_at is null
  and public.authorize('bewertung.select');
grant select on public.mitarbeiter_bewertung to authenticated;

-- Vue métadonnées documents (ablauf_am/status/kategorie) SANS le fichier —
-- pour le suivi planbar & les alertes J-30/J-7 (§3.4 : Einsatzleiter métadonnées).
create or replace view public.ma_dokumente_meta
with (security_barrier = true) as
select d.id, d.mitarbeiter_id, d.typ_id, t.name as typ_name, t.kategorie,
       d.ablauf_am, d.status
from public.ma_dokumente d
join public.dokument_typen t on t.id = d.typ_id
where d.deleted_at is null
  and public.authorize('dokumente.meta.select');
grant select on public.ma_dokumente_meta to authenticated;

-- (b) Ouverture d'un document MÉDICAL : accès loggé (Art. 9 DSGVO). Chaque appel
--     journalise l'accès (pas d'idempotence : toute lecture est tracée) et
--     retourne le fichier. Réservé à dokumente.medizinisch.select.
create or replace function public.dokument_medizinisch_oeffnen(p_dokument_id uuid)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_datei uuid;
  v_pfad  text;
  v_ma    uuid;
  v_med   boolean;
begin
  if not public.authorize('dokumente.medizinisch.select') then
    raise exception 'Keine Berechtigung (dokumente.medizinisch.select)' using errcode = '42501';
  end if;

  select d.datei_id, d.mitarbeiter_id, (t.kategorie = 'medizinisch')
    into v_datei, v_ma, v_med
    from public.ma_dokumente d
    join public.dokument_typen t on t.id = d.typ_id
    where d.id = p_dokument_id and d.deleted_at is null;

  if v_ma is null then
    raise exception 'Dokument % nicht gefunden', p_dokument_id;
  end if;
  if not v_med then
    raise exception 'Dokument % ist nicht medizinisch — normaler Zugriff', p_dokument_id using errcode = '22023';
  end if;

  select pfad into v_pfad from public.dateien where id = v_datei;

  -- Zugriff journalisieren (Art. 9 DSGVO — traçabilité obligatoire).
  perform public.log_event('dokument.medizinisch_geoeffnet', 'ma_dokumente', p_dokument_id,
    jsonb_build_object('mitarbeiter_id', v_ma, 'datei_id', v_datei));

  return jsonb_build_object('dokument_id', p_dokument_id, 'mitarbeiter_id', v_ma,
                            'datei_id', v_datei, 'pfad', v_pfad);
end $$;
grant execute on function public.dokument_medizinisch_oeffnen(uuid) to authenticated, service_role;

-- (c) Export Art. 15 DSGVO : dossier complet d'un MA (note & événements inclus),
--     réservé à dsgvo.export (Verwaltung/GF/Admin), l'export est journalisé.
create or replace function public.dsgvo_export(p_mitarbeiter_id uuid)
returns jsonb
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_out jsonb;
begin
  if not public.authorize('dsgvo.export') then
    raise exception 'Keine Berechtigung (dsgvo.export)' using errcode = '42501';
  end if;

  select jsonb_build_object(
    'mitarbeiter',   (select to_jsonb(m) from public.mitarbeiter m where m.id = p_mitarbeiter_id),
    'dokumente',     (select coalesce(jsonb_agg(to_jsonb(d)), '[]'::jsonb) from public.ma_dokumente d where d.mitarbeiter_id = p_mitarbeiter_id),
    'schulungen',    (select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) from public.schulungen s where s.mitarbeiter_id = p_mitarbeiter_id),
    'bewertung',     (select coalesce(jsonb_agg(to_jsonb(e)), '[]'::jsonb) from public.ma_bewertung_ereignisse e where e.mitarbeiter_id = p_mitarbeiter_id),
    'stellungnahmen',(select coalesce(jsonb_agg(to_jsonb(v)), '[]'::jsonb) from public.stellungnahme_verursacher v where v.mitarbeiter_id = p_mitarbeiter_id),
    'presence',      (select coalesce(jsonb_agg(to_jsonb(p)), '[]'::jsonb) from public.presence p where p.mitarbeiter_id = p_mitarbeiter_id),
    'urlaub_konto',  (select coalesce(jsonb_agg(to_jsonb(u)), '[]'::jsonb) from public.urlaub_konto u where u.mitarbeiter_id = p_mitarbeiter_id),
    'sonstige_antraege', (select coalesce(jsonb_agg(to_jsonb(a)), '[]'::jsonb) from public.sonstige_antraege a where a.mitarbeiter_id = p_mitarbeiter_id)
  ) into v_out;

  perform public.log_event('dsgvo.export', 'mitarbeiter', p_mitarbeiter_id,
    jsonb_build_object('umfang', 'art15'));

  return v_out;
end $$;
grant execute on function public.dsgvo_export(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 12) Triggers techniques : updated_at + audit.
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.dokument_typen;
create trigger trg_90_updated_at before update on public.dokument_typen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.ma_dokumente;
create trigger trg_90_updated_at before update on public.ma_dokumente
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.schulungen;
create trigger trg_90_updated_at before update on public.schulungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.kosten_positionen;
create trigger trg_90_updated_at before update on public.kosten_positionen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.stellungnahmen;
create trigger trg_90_updated_at before update on public.stellungnahmen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.todos;
create trigger trg_90_updated_at before update on public.todos
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.sonstige_antraege;
create trigger trg_90_updated_at before update on public.sonstige_antraege
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_99_audit on public.dokument_typen;
create trigger trg_99_audit after insert or update or delete on public.dokument_typen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ma_dokumente;
create trigger trg_99_audit after insert or update or delete on public.ma_dokumente
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.schulungen;
create trigger trg_99_audit after insert or update or delete on public.schulungen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.kosten_positionen;
create trigger trg_99_audit after insert or update or delete on public.kosten_positionen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.ma_bewertung_ereignisse;
create trigger trg_99_audit after insert or update or delete on public.ma_bewertung_ereignisse
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.stellungnahmen;
create trigger trg_99_audit after insert or update or delete on public.stellungnahmen
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.stellungnahme_verursacher;
create trigger trg_99_audit after insert or update or delete on public.stellungnahme_verursacher
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.todos;
create trigger trg_99_audit after insert or update or delete on public.todos
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.sonstige_antraege;
create trigger trg_99_audit after insert or update or delete on public.sonstige_antraege
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
-- 13) RLS — deny by default (§3), policies ciblées (§3.4).
-- ---------------------------------------------------------------------------
alter table public.dokument_typen             enable row level security;
alter table public.ma_dokumente               enable row level security;
alter table public.schulungen                 enable row level security;
alter table public.kosten_positionen          enable row level security;
alter table public.ma_bewertung_ereignisse    enable row level security;
alter table public.stellungnahmen             enable row level security;
alter table public.stellungnahme_verursacher  enable row level security;
alter table public.todos                      enable row level security;
alter table public.sonstige_antraege          enable row level security;

-- dokument_typen : catalogue lisible par tout compte connecté (l'app en a besoin
-- pour les formulaires) ; écriture Verwaltung/Admin.
drop policy if exists dokument_typen_select on public.dokument_typen;
create policy dokument_typen_select on public.dokument_typen
  for select to authenticated using (true);
drop policy if exists dokument_typen_schreiben on public.dokument_typen;
create policy dokument_typen_schreiben on public.dokument_typen
  for all to authenticated
  using ((select public.authorize('dokumente.write')))
  with check ((select public.authorize('dokumente.write')));

-- ma_dokumente : medizinisch → dokumente.medizinisch.select ; autres →
-- dokumente.select OU le MA propriétaire (§3.4). Écriture : dokumente.write.
drop policy if exists ma_dokumente_select on public.ma_dokumente;
create policy ma_dokumente_select on public.ma_dokumente
  for select to authenticated
  using (
    case
      when (select public.dokument_ist_medizinisch(typ_id))
        then (select public.authorize('dokumente.medizinisch.select'))
      else (select public.authorize('dokumente.select'))
        or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    end
  );
drop policy if exists ma_dokumente_schreiben on public.ma_dokumente;
create policy ma_dokumente_schreiben on public.ma_dokumente
  for all to authenticated
  using ((select public.authorize('dokumente.write')))
  with check ((select public.authorize('dokumente.write')));

-- schulungen : lecture Verwaltung/direction/Statistiker (kosten) ; écriture Verwaltung.
drop policy if exists schulungen_select on public.schulungen;
create policy schulungen_select on public.schulungen
  for select to authenticated using ((select public.authorize('schulungen.select')));
drop policy if exists schulungen_schreiben on public.schulungen;
create policy schulungen_schreiben on public.schulungen
  for all to authenticated
  using ((select public.authorize('schulungen.write')))
  with check ((select public.authorize('schulungen.write')));

-- kosten_positionen : lecture kosten.select (Statistiker/Verwaltung/direction) ;
-- écriture kosten.write (Verwaltung standard + Statistiker flexible + Admin, N2).
drop policy if exists kosten_positionen_select on public.kosten_positionen;
create policy kosten_positionen_select on public.kosten_positionen
  for select to authenticated using ((select public.authorize('kosten.select')));
drop policy if exists kosten_positionen_schreiben on public.kosten_positionen;
create policy kosten_positionen_schreiben on public.kosten_positionen
  for all to authenticated
  using ((select public.authorize('kosten.write')))
  with check ((select public.authorize('kosten.write')));

-- ma_bewertung_ereignisse : lecture bewertung.select (Dispo/direction, JAMAIS le
-- MA — §3.4) ; écriture manuelle bewertung.write (les triggers passent en definer).
drop policy if exists ma_bewertung_select on public.ma_bewertung_ereignisse;
create policy ma_bewertung_select on public.ma_bewertung_ereignisse
  for select to authenticated using ((select public.authorize('bewertung.select')));
drop policy if exists ma_bewertung_schreiben on public.ma_bewertung_ereignisse;
create policy ma_bewertung_schreiben on public.ma_bewertung_ereignisse
  for all to authenticated
  using ((select public.authorize('bewertung.write')))
  with check ((select public.authorize('bewertung.write')));

-- stellungnahmen : Einsatzleiter + direction (§2.6) — jamais le MA.
drop policy if exists stellungnahmen_select on public.stellungnahmen;
create policy stellungnahmen_select on public.stellungnahmen
  for select to authenticated using ((select public.authorize('stellungnahmen.select')));
drop policy if exists stellungnahmen_schreiben on public.stellungnahmen;
create policy stellungnahmen_schreiben on public.stellungnahmen
  for all to authenticated
  using ((select public.authorize('stellungnahmen.write')))
  with check ((select public.authorize('stellungnahmen.write')));

drop policy if exists stellungnahme_verursacher_select on public.stellungnahme_verursacher;
create policy stellungnahme_verursacher_select on public.stellungnahme_verursacher
  for select to authenticated using ((select public.authorize('stellungnahmen.select')));
drop policy if exists stellungnahme_verursacher_schreiben on public.stellungnahme_verursacher;
create policy stellungnahme_verursacher_schreiben on public.stellungnahme_verursacher
  for all to authenticated
  using ((select public.authorize('stellungnahmen.write')))
  with check ((select public.authorize('stellungnahmen.write')));

-- todos : chacun voit/gère les SIENNES (besitzer_id = compte) ou celles de son
-- rôle (besitzer_rolle) ; GF/Teamleiter/Admin voient tout (todos.uebersicht) et
-- assignent (todos.zuweisen) ; création 'selbst' par tout compte pour lui-même.
drop policy if exists todos_select on public.todos;
create policy todos_select on public.todos
  for select to authenticated
  using (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = (select public.jwt_rolle())
    or (select public.authorize('todos.uebersicht'))
  );
drop policy if exists todos_insert_selbst on public.todos;
create policy todos_insert_selbst on public.todos
  for insert to authenticated
  with check (besitzer_id = (select auth.uid()) and quelle = 'selbst');
drop policy if exists todos_insert_zuweisen on public.todos;
create policy todos_insert_zuweisen on public.todos
  for insert to authenticated
  with check ((select public.authorize('todos.zuweisen')) and quelle = 'zugewiesen');
drop policy if exists todos_update on public.todos;
create policy todos_update on public.todos
  for update to authenticated
  using (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = (select public.jwt_rolle())
    or (select public.authorize('todos.zuweisen'))
    or (select public.authorize('todos.uebersicht'))
  )
  with check (
    besitzer_id = (select auth.uid())
    or besitzer_rolle::text = (select public.jwt_rolle())
    or (select public.authorize('todos.zuweisen'))
    or (select public.authorize('todos.uebersicht'))
  );
drop policy if exists todos_delete on public.todos;
create policy todos_delete on public.todos
  for delete to authenticated
  using (
    (besitzer_id = (select auth.uid()) and quelle = 'selbst')
    or (select public.authorize('todos.zuweisen'))
  );

-- sonstige_antraege : le MA voit/dépose les siens (beantragt) ; traitement par
-- antraege.sonstige.write (Verwaltung/Lohn/Einsatzleiter/Admin).
drop policy if exists sonstige_antraege_select on public.sonstige_antraege;
create policy sonstige_antraege_select on public.sonstige_antraege
  for select to authenticated
  using (
    (select public.authorize('antraege.sonstige.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists sonstige_antraege_insert on public.sonstige_antraege;
create policy sonstige_antraege_insert on public.sonstige_antraege
  for insert to authenticated
  with check (
    (select public.authorize('antraege.sonstige.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );
drop policy if exists sonstige_antraege_update on public.sonstige_antraege;
create policy sonstige_antraege_update on public.sonstige_antraege
  for update to authenticated
  using (
    (select public.authorize('antraege.sonstige.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  )
  with check (
    (select public.authorize('antraege.sonstige.write'))
    or (mitarbeiter_id = (select public.eigene_mitarbeiter_id()) and status = 'beantragt')
  );

-- ---------------------------------------------------------------------------
-- 14) GRANTs (la RLS fait autorité ; anon : aucun accès).
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on
  public.dokument_typen,
  public.ma_dokumente,
  public.schulungen,
  public.kosten_positionen,
  public.ma_bewertung_ereignisse,
  public.stellungnahmen,
  public.stellungnahme_verursacher,
  public.todos,
  public.sonstige_antraege
to authenticated;

grant all on
  public.dokument_typen,
  public.ma_dokumente,
  public.schulungen,
  public.kosten_positionen,
  public.ma_bewertung_ereignisse,
  public.stellungnahmen,
  public.stellungnahme_verursacher,
  public.todos,
  public.sonstige_antraege
to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260718500000_p6_chat_schicht.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260718500000_p6_chat_schicht.sql — P6 : chat par SCHICHT (v2)
-- =============================================================================
-- PLAN-V2.md §2.8 (konversationen/nachrichten), §7-P6, et Wortlaut
-- (docs/ANFORDERUNGEN-WORTLAUT.md) :
--   §4  « chat par Schicht » ; « message groupé au Schicht du jour + privé à une
--        personne planifiée avec lui » ;
--   correction 18.07 : « chat groupé PAR SCHICHT pas par Kalenderwoche » — la KW
--        comme critère de groupe n'a aucun sens, on regroupe par Schicht.
--   §22 (bonus retenu) : chat par Schicht à cycle de vie AUTOMATIQUE — créé à la
--        planification, membres = l'ÉQUIPE du Schicht, ARCHIVÉ (lecture seule) à
--        la clôture.
--
-- Modèle :
--   1. konversationen        — un fil (typ schicht/sakra_kanal/direkt/gruppe),
--                              ref vers son objet (schichten pour typ=schicht),
--                              cycle de vie status aktiv/archiviert.
--   2. konversation_teilnehmer — membres (profil) + letzte_lesung_am (badge non
--                              lus). Pour un chat de SCHICHT : synchronisé par
--                              trigger sur zuweisungen → membres = équipe du Schicht.
--   3. nachrichten           — text et/ou datei_id, gepinnt, autor.
--
-- Invariants garantis côté base (vérifiés par db-test.mjs, section V) :
--   • le chat d'un Schicht naît à la 1re planification (INSERT zuweisungen) et
--     ses membres SONT EXACTEMENT l'équipe planifiée sur ce Schicht (trigger) ;
--   • une conversation 'direkt' ne peut avoir que 2 participants et seulement
--     entre collègues d'un même Schicht (RPC + trigger de garde) ;
--   • à la clôture du Schicht (status abgeschlossen/storniert) la conversation
--     passe archiviert → lecture seule (INSERT nachricht refusé) ;
--   • RLS = PARTICIPANTS (ist_teilnehmer). Exception documentée §3.3 : lecture
--     des conversations de Schicht ARCHIVÉES par les rôles de supervision
--     (Baustellen-Postfach) via authorize('chat.archiv.select').
--
-- Convention (mêmes que P1–P5) : id uuid pk gen_random_uuid(), created_at/
-- updated_at (trigger trg_90), created_by → profiles, écritures sensibles via
-- trigger/RPC security definer, RLS deny by default. PGlite (CI) : pas de
-- pg_cron ; l'archivage est un trigger, pas un scan.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Enums.
-- ---------------------------------------------------------------------------
do $$ begin
create type public.konversation_typ as enum (
  'schicht',      -- fil de l'équipe d'un Schicht (ref_id → schichten.id)
  'sakra_kanal',  -- canal unique LN-Management ↔ tous les Sakras (§14, P4)
  'direkt',       -- messagerie privée entre 2 personnes d'un même Schicht (§4)
  'gruppe'        -- groupe ad hoc (réserve)
);
exception when duplicate_object then null; end $$;

do $$ begin
create type public.konversation_status as enum (
  'aktiv',
  'archiviert'    -- lecture seule (Schicht clôturé)
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 1) konversationen.
-- ---------------------------------------------------------------------------
create table if not exists public.konversationen (
  id            uuid primary key default gen_random_uuid(),
  typ           public.konversation_typ not null,
  ref_tabelle   text,                         -- 'schichten' pour typ=schicht
  ref_id        uuid,                         -- schicht_id pour typ=schicht
  titel         text,
  status        public.konversation_status not null default 'aktiv',
  archiviert_am timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  created_by    uuid references public.profiles (id)
);
-- Un seul fil par Schicht (le trigger schicht_team_sync s'appuie dessus).
create unique index if not exists konversationen_schicht_unique
  on public.konversationen (ref_id) where typ = 'schicht';
create index if not exists konversationen_ref_idx on public.konversationen (ref_tabelle, ref_id);
create index if not exists konversationen_typ_status_idx on public.konversationen (typ, status);
comment on table public.konversationen is
  'Fils de discussion (§2.8). typ=schicht → membres = équipe du Schicht (trigger), archivé à la clôture. RLS = participants (+ archives §3.3).';

-- ---------------------------------------------------------------------------
-- 2) konversation_teilnehmer — membres. letzte_lesung_am alimente le badge.
-- ---------------------------------------------------------------------------
create table if not exists public.konversation_teilnehmer (
  id               uuid primary key default gen_random_uuid(),
  konversation_id  uuid not null references public.konversationen (id) on delete cascade,
  profil_id        uuid not null references public.profiles (id) on delete cascade,
  letzte_lesung_am timestamptz,
  created_at       timestamptz not null default now(),
  unique (konversation_id, profil_id)
);
create index if not exists konversation_teilnehmer_profil_idx on public.konversation_teilnehmer (profil_id);
comment on table public.konversation_teilnehmer is
  'Membres d''une conversation + letzte_lesung_am (non-lus). Pour un chat de Schicht : synchronisé sur zuweisungen (membres = équipe planifiée).';

-- ---------------------------------------------------------------------------
-- 3) nachrichten — un message porte du texte et/ou un fichier (§25 : upload).
-- ---------------------------------------------------------------------------
create table if not exists public.nachrichten (
  id              uuid primary key default gen_random_uuid(),
  konversation_id uuid not null references public.konversationen (id) on delete cascade,
  autor_id        uuid references public.profiles (id),
  text            text,
  datei_id        uuid references public.dateien (id),
  gepinnt         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  constraint nachrichten_inhalt_ck check (text is not null or datei_id is not null)
);
create index if not exists nachrichten_konversation_idx on public.nachrichten (konversation_id, created_at);
create index if not exists nachrichten_gepinnt_idx on public.nachrichten (konversation_id) where gepinnt;
comment on table public.nachrichten is
  'Messages d''une conversation (text et/ou datei_id, gepinnt). Temps réel : Broadcast privé chat:{konversation_id} (§1.3).';

-- ---------------------------------------------------------------------------
-- 4) Helper RLS : le compte connecté est-il PARTICIPANT de cette conversation ?
--    security definer (évite la récursion de policy sur konversation_teilnehmer).
-- ---------------------------------------------------------------------------
create or replace function public.ist_teilnehmer(p_konversation uuid)
returns boolean
language sql stable
security definer set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.konversation_teilnehmer t
    where t.konversation_id = p_konversation
      and t.profil_id = auth.uid()
  )
$$;
grant execute on function public.ist_teilnehmer(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 5) schicht_konversation_sichern — fil (idempotent) d'un Schicht + son titre.
--    security definer : appelé depuis un trigger sur zuweisungen (JWT Dispo).
-- ---------------------------------------------------------------------------
create or replace function public.schicht_konversation_sichern(p_schicht uuid)
returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_konv  uuid;
  v_titel text;
begin
  select k.id into v_konv
  from public.konversationen k
  where k.typ = 'schicht' and k.ref_id = p_schicht;
  if v_konv is not null then
    return v_konv;
  end if;

  select coalesce(b.name, 'Schicht') || ' · ' || to_char(s.datum, 'DD.MM.YYYY')
    into v_titel
  from public.schichten s
  join public.baustellen b on b.id = s.baustelle_id
  where s.id = p_schicht;

  insert into public.konversationen (typ, ref_tabelle, ref_id, titel)
  values ('schicht', 'schichten', p_schicht, coalesce(v_titel, 'Schicht'))
  returning id into v_konv;
  return v_konv;
end $$;
revoke execute on function public.schicht_konversation_sichern(uuid) from public;
grant execute on function public.schicht_konversation_sichern(uuid) to service_role;

-- ---------------------------------------------------------------------------
-- 6) Synchronisation ÉQUIPE ⇄ MEMBRES du chat de Schicht (Wortlaut §22 :
--    « membres = l'équipe »). À chaque Zuweisung créée : le fil existe et le MA
--    (ses comptes actifs) devient membre. À chaque Zuweisung supprimée : si le
--    MA n'a plus de Zuweisung sur ce Schicht, il quitte le fil.
-- ---------------------------------------------------------------------------
create or replace function public.schicht_team_sync()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_konv   uuid;
  v_profil uuid;
begin
  v_konv := public.schicht_konversation_sichern(new.schicht_id);
  for v_profil in
    select p.id from public.profiles p
    where p.mitarbeiter_uuid = new.mitarbeiter_id and p.aktiv
  loop
    insert into public.konversation_teilnehmer (konversation_id, profil_id)
    values (v_konv, v_profil)
    on conflict (konversation_id, profil_id) do nothing;
  end loop;
  return null;
end $$;

create or replace function public.schicht_team_entfernen()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from public.zuweisungen z
    where z.schicht_id = old.schicht_id and z.mitarbeiter_id = old.mitarbeiter_id
  ) then
    return null;                       -- encore planifié (autre Zuweisung) : reste membre
  end if;
  delete from public.konversation_teilnehmer t
  using public.konversationen k
  where t.konversation_id = k.id
    and k.typ = 'schicht' and k.ref_id = old.schicht_id
    and t.profil_id in (
      select p.id from public.profiles p where p.mitarbeiter_uuid = old.mitarbeiter_id
    );
  return null;
end $$;

drop trigger if exists trg_74_chat_team on public.zuweisungen;
create trigger trg_74_chat_team after insert on public.zuweisungen
  for each row execute function public.schicht_team_sync();
drop trigger if exists trg_74_chat_team_del on public.zuweisungen;
create trigger trg_74_chat_team_del after delete on public.zuweisungen
  for each row execute function public.schicht_team_entfernen();

-- ---------------------------------------------------------------------------
-- 7) Cycle de vie : à la clôture du Schicht (abgeschlossen/storniert), le fil
--    passe ARCHIVIERT (lecture seule). Wortlaut §22 : « archivé à la clôture ».
-- ---------------------------------------------------------------------------
create or replace function public.schicht_chat_archivieren()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('abgeschlossen', 'storniert') then
    update public.konversationen
    set status = 'archiviert', archiviert_am = now()
    where typ = 'schicht' and ref_id = new.id and status = 'aktiv';
  end if;
  return new;
end $$;

drop trigger if exists trg_74_chat_archiv on public.schichten;
create trigger trg_74_chat_archiv after update on public.schichten
  for each row execute function public.schicht_chat_archivieren();

-- ---------------------------------------------------------------------------
-- 8) nachricht_basis (BEFORE INSERT) : (a) l'autor d'un client est TOUJOURS
--    lui-même (jamais forgé) ; (b) pas d'écriture dans un fil archivé.
-- ---------------------------------------------------------------------------
create or replace function public.nachricht_basis()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if public.jwt_rolle() is not null then
    new.autor_id := auth.uid();        -- client authentifié : autor = auth.uid()
  end if;
  if exists (
    select 1 from public.konversationen k
    where k.id = new.konversation_id and k.status = 'archiviert'
  ) then
    raise exception 'Konversation archiviert — nur Lesezugriff'
      using errcode = '42501';
  end if;
  return new;
end $$;

drop trigger if exists trg_04_nachricht_basis on public.nachrichten;
create trigger trg_04_nachricht_basis before insert on public.nachrichten
  for each row execute function public.nachricht_basis();

-- ---------------------------------------------------------------------------
-- 9) Garde 'direkt' : une conversation privée = 2 participants MAXIMUM
--    (Wortlaut §4 : « une personne en particulier »).
-- ---------------------------------------------------------------------------
create or replace function public.teilnehmer_direkt_limit()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  if exists (
    select 1 from public.konversationen k
    where k.id = new.konversation_id and k.typ = 'direkt'
  ) and (
    select count(*) from public.konversation_teilnehmer t
    where t.konversation_id = new.konversation_id
  ) >= 2 then
    raise exception 'Direktnachricht: nur 2 Teilnehmer erlaubt'
      using errcode = '23514';
  end if;
  return new;
end $$;

drop trigger if exists trg_04_direkt_limit on public.konversation_teilnehmer;
create trigger trg_04_direkt_limit before insert on public.konversation_teilnehmer
  for each row execute function public.teilnehmer_direkt_limit();

-- ---------------------------------------------------------------------------
-- 10) RPC direkt_konversation_oeffnen — ouvre (ou retrouve) le fil privé entre
--     le MA connecté et un COLLÈGUE d'un même Schicht (Wortlaut §4 :
--     « choisir une personne en particulier planifiée avec lui pour l'écrire »).
--     Refus si le partenaire n'est pas un collègue (ist_kollege) — RLS métier.
-- ---------------------------------------------------------------------------
create or replace function public.direkt_konversation_oeffnen(p_partner_profil uuid)
returns uuid
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_mich       uuid := auth.uid();
  v_partner_ma uuid;
  v_konv       uuid;
begin
  if v_mich is null then
    raise exception 'Nicht angemeldet' using errcode = '42501';
  end if;
  if p_partner_profil = v_mich then
    raise exception 'Direktnachricht an sich selbst nicht möglich' using errcode = '22023';
  end if;
  select p.mitarbeiter_uuid into v_partner_ma
  from public.profiles p where p.id = p_partner_profil;
  if v_partner_ma is null then
    raise exception 'Partner ist kein Mitarbeiter' using errcode = '42501';
  end if;
  if not public.ist_kollege(v_partner_ma) then
    raise exception 'Direktnachricht nur mit Kolleg:innen desselben Schichts'
      using errcode = '42501';
  end if;

  -- fil privé existant entre exactement ces deux profils ?
  select k.id into v_konv
  from public.konversationen k
  where k.typ = 'direkt'
    and (select count(*) from public.konversation_teilnehmer t where t.konversation_id = k.id) = 2
    and exists (select 1 from public.konversation_teilnehmer t where t.konversation_id = k.id and t.profil_id = v_mich)
    and exists (select 1 from public.konversation_teilnehmer t where t.konversation_id = k.id and t.profil_id = p_partner_profil)
  limit 1;

  if v_konv is null then
    insert into public.konversationen (typ, titel, created_by)
    values ('direkt', null, v_mich)
    returning id into v_konv;
    insert into public.konversation_teilnehmer (konversation_id, profil_id)
    values (v_konv, v_mich), (v_konv, p_partner_profil);
  end if;
  return v_konv;
end $$;
grant execute on function public.direkt_konversation_oeffnen(uuid) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 11) Triggers techniques (updated_at + audit du CYCLE DE VIE des fils ;
--     pas d'audit sur nachrichten : volume élevé, aucune valeur d'audit).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.konversationen;
create trigger trg_90_updated_at before update on public.konversationen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_90_updated_at on public.nachrichten;
create trigger trg_90_updated_at before update on public.nachrichten
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_99_audit on public.konversationen;
create trigger trg_99_audit after insert or update or delete on public.konversationen
  for each row execute function public.audit_zeile();

-- ---------------------------------------------------------------------------
-- 12) RLS — deny by default, PARTICIPANTS (+ archives Schicht §3.3).
-- ---------------------------------------------------------------------------
alter table public.konversationen           enable row level security;
alter table public.konversation_teilnehmer  enable row level security;
alter table public.nachrichten              enable row level security;

-- konversationen : les participants ; + les rôles de supervision lisent les
-- fils de Schicht ARCHIVÉS (Baustellen-Postfach — résout la contradiction
-- onglet Chat / dossier chantier, PLAN-V2 §3.3). Aucune écriture client
-- (création par trigger/RPC security definer).
drop policy if exists konversationen_select on public.konversationen;
create policy konversationen_select on public.konversationen
  for select to authenticated
  using (
    public.ist_teilnehmer(id)
    or (typ = 'schicht' and status = 'archiviert' and (select public.authorize('chat.archiv.select')))
  );

-- teilnehmer : un participant voit la liste des membres de SES conversations ;
-- il ne met à jour QUE sa propre ligne (letzte_lesung_am — badge non lus).
drop policy if exists konversation_teilnehmer_select on public.konversation_teilnehmer;
create policy konversation_teilnehmer_select on public.konversation_teilnehmer
  for select to authenticated
  using (public.ist_teilnehmer(konversation_id));
drop policy if exists konversation_teilnehmer_lesung on public.konversation_teilnehmer;
create policy konversation_teilnehmer_lesung on public.konversation_teilnehmer
  for update to authenticated
  using (profil_id = (select auth.uid()))
  with check (profil_id = (select auth.uid()));

-- nachrichten : les participants lisent et postent (autor forcé + garde archivé
-- par trg_04_nachricht_basis) ; supervision → lecture des archives de Schicht.
drop policy if exists nachrichten_select on public.nachrichten;
create policy nachrichten_select on public.nachrichten
  for select to authenticated
  using (
    public.ist_teilnehmer(konversation_id)
    or exists (
      select 1 from public.konversationen k
      where k.id = konversation_id and k.typ = 'schicht' and k.status = 'archiviert'
        and (select public.authorize('chat.archiv.select'))
    )
  );
drop policy if exists nachrichten_insert on public.nachrichten;
create policy nachrichten_insert on public.nachrichten
  for insert to authenticated
  with check (public.ist_teilnehmer(konversation_id));
drop policy if exists nachrichten_update on public.nachrichten;
create policy nachrichten_update on public.nachrichten
  for update to authenticated
  using (public.ist_teilnehmer(konversation_id))
  with check (public.ist_teilnehmer(konversation_id));

-- ---------------------------------------------------------------------------
-- 13) GRANTs minimaux (la RLS fait autorité).
-- ---------------------------------------------------------------------------
grant select on public.konversationen to authenticated;
grant select, update on public.konversation_teilnehmer to authenticated;
grant select, insert, update on public.nachrichten to authenticated;
grant all on public.konversationen, public.konversation_teilnehmer,
             public.nachrichten to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260718700000_p7_statistik_rentabilitaet.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260718700000_p7_statistik_rentabilitaet.sql — P7 (étape 1/4) : Statistiker
-- Remontée des Kosten avec Vorschlag de Zuordnung · rentabilité par chantier
-- automatique · pauschalisation carburant · analyse de déficit.
-- =============================================================================
-- PLAN-V2.md §2.9 (agg_kosten_baustelle par delta ; règle de répartition du
-- carburant : Tank d'une Baustelle attribué à ELLE seule, Besondere Fahrten
-- pauschalisées/redistribuées) et §7-P7 ; docs/ANFORDERUNGEN-WORTLAUT.md §20 :
--   « tout les kosten … qui se refere aux chantier doivent automatiquement
--     remonter avec vorschlag du zuordnung et le … statistiker prüfen et
--     accepte le vorschlag ou le refuse et zuordnen manuelement … la
--     rentabilite par chantier se calcul tout seul … si le chantier est
--     deficitaire … l application doit pouvoir lui donner un ensemble de
--     mesures et de chiffres ». §64 : « les anfrages de carburant qui n ont
--     pas trait aux chantier … pauschaliser et redistruibuer a tout les
--     chantiers … mais le tank pour un baustelle n est rien qu attribuer a ce
--     baustelle ».
--
-- Modèle serveur (miroir de src/modules/statistik/logic.js) :
--   1. agg_kosten_baustelle(baustelle_id, tag, lohn, kraftstoff, material,
--      sonstige, erloes) — agrégat par DELTA (UPSERT, jamais de refresh) ;
--      alimenté par : delta RPC (Lohn/Material/Kraftstoff des modules),
--      kosten_zuordnungen (sonstige), rechnung_zuordnungen (erloes), et le
--      trigger Kraftstoff-Schicht (kraftstoff je Baustelle).
--   2. kosten_zuordnungen — file de Vorschläge : chaque kosten_position qui
--      remonte crée UN Vorschlag ; le Statistiker le bestätigt / lehnt ab
--      (pauschal) / ordne manuell zu (RPC security definer). Seule une
--      Zuordnung bestätigt/manuell vers une Baustelle alimente `sonstige`.
--   3. stats_rentabilitaet_baustelle — vue plus/minus par chantier + colonne
--      « davon Pauschal-Umlage » (Besondere Fahrten redistribuées), réservée
--      rentabilitaet.select (Statistiker/Lohn/GF/Teamleiter/Admin).
--   Conventions P1 : id uuid, created_at/updated_at (trg_90), audit trg_99,
--   RLS deny by default, écritures métier par RPC, event_log dans la transaction.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0) Enum du cycle de Zuordnung d'un Kosten-Item (Wortlaut §20).
-- ---------------------------------------------------------------------------
do $$ begin
create type public.kosten_zuordnung_status as enum (
  'vorschlag',    -- remonté, en attente de la Prüfung du Statistiker
  'bestaetigt',   -- Vorschlag accepté (garde la Baustelle proposée)
  'manuell',      -- refusé puis réaffecté manuellement à une autre Baustelle
  'abgelehnt'     -- refusé sans Baustelle → coût pauschalisé (Umlage)
);
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 1) agg_kosten_baustelle — agrégat par delta (§2.9). Aucun accès client
--    direct : lecture via la vue stats_rentabilitaet_baustelle.
-- ---------------------------------------------------------------------------
create table if not exists public.agg_kosten_baustelle (
  baustelle_id uuid not null references public.baustellen (id) on delete cascade,
  tag          date not null,
  lohn         numeric(12,2) not null default 0,
  kraftstoff   numeric(12,2) not null default 0,
  material     numeric(12,2) not null default 0,
  sonstige     numeric(12,2) not null default 0,
  erloes       numeric(12,2) not null default 0,
  updated_at   timestamptz not null default now(),
  primary key (baustelle_id, tag)
);
comment on table public.agg_kosten_baustelle is
  'Rentabilité par chantier (§2.9) : Kosten (Lohn/Kraftstoff/Material/sonstige) vs Erlös, par jour, agrégés par delta. Tank d''une Baustelle → colonne kraftstoff de CETTE Baustelle ; Besondere Fahrten pauschalisées dans la vue.';

-- UPSERT par delta (jamais de refresh complet). service_role uniquement :
-- appelé par les triggers (definer) et par les modules Lohn/Material/Kraftstoff.
create or replace function public.agg_kosten_baustelle_delta(
  p_baustelle  uuid,
  p_tag        date,
  p_lohn       numeric default 0,
  p_kraftstoff numeric default 0,
  p_material   numeric default 0,
  p_sonstige   numeric default 0,
  p_erloes     numeric default 0
) returns void
language sql
security definer set search_path = public, pg_temp
as $$
  insert into public.agg_kosten_baustelle as a
    (baustelle_id, tag, lohn, kraftstoff, material, sonstige, erloes)
  values (p_baustelle, p_tag, coalesce(p_lohn,0), coalesce(p_kraftstoff,0),
          coalesce(p_material,0), coalesce(p_sonstige,0), coalesce(p_erloes,0))
  on conflict (baustelle_id, tag) do update
    set lohn       = a.lohn       + excluded.lohn,
        kraftstoff = a.kraftstoff + excluded.kraftstoff,
        material   = a.material   + excluded.material,
        sonstige   = a.sonstige   + excluded.sonstige,
        erloes     = a.erloes     + excluded.erloes,
        updated_at = now();
$$;
revoke execute on function public.agg_kosten_baustelle_delta(uuid, date, numeric, numeric, numeric, numeric, numeric) from public;
grant execute on function public.agg_kosten_baustelle_delta(uuid, date, numeric, numeric, numeric, numeric, numeric) to service_role;

-- ---------------------------------------------------------------------------
-- 2) kosten_zuordnungen — file de Vorschläge. Une ligne par kosten_position
--    qui remonte ; verbucht_* = mémoire de ce qui a été porté dans l'agg
--    (delta fiable même si la décision change).
-- ---------------------------------------------------------------------------
create table if not exists public.kosten_zuordnungen (
  id                     uuid primary key default gen_random_uuid(),
  kosten_position_id     uuid not null unique references public.kosten_positionen (id) on delete cascade,
  vorschlag_baustelle_id uuid references public.baustellen (id) on delete set null,  -- null = Pauschal-Umlage
  ziel_baustelle_id      uuid references public.baustellen (id) on delete set null,  -- Baustelle effective après décision
  status                 public.kosten_zuordnung_status not null default 'vorschlag',
  entschieden_von        uuid references public.profiles (id),
  entschieden_am         timestamptz,
  -- Mémoire de la comptabilisation dans agg_kosten_baustelle.sonstige :
  verbucht_baustelle_id  uuid references public.baustellen (id) on delete set null,
  verbucht_betrag        numeric(12,2),
  verbucht_tag           date,
  client_request_id      text unique,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);
create index if not exists kosten_zuordnungen_status_idx on public.kosten_zuordnungen (status);
create index if not exists kosten_zuordnungen_ziel_idx on public.kosten_zuordnungen (ziel_baustelle_id);
comment on table public.kosten_zuordnungen is
  'File de Vorschläge de Zuordnung (Wortlaut §20). vorschlag = à prüfen ; bestaetigt/manuell (avec ziel) → alimente agg_kosten_baustelle.sonstige ; abgelehnt → pauschal.';

-- Auto-Vorschlag : chaque kosten_position qui remonte crée SON Vorschlag
-- (baustelle proposée = kp.baustelle_id, null = Pauschal-Umlage).
create or replace function public.kosten_position_vorschlag()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
begin
  insert into public.kosten_zuordnungen (kosten_position_id, vorschlag_baustelle_id, status)
  values (new.id, new.baustelle_id, 'vorschlag')
  on conflict (kosten_position_id) do nothing;
  return new;
end $$;

drop trigger if exists trg_40_vorschlag on public.kosten_positionen;
create trigger trg_40_vorschlag after insert on public.kosten_positionen
  for each row execute function public.kosten_position_vorschlag();

-- Delta de la Zuordnung vers agg_kosten_baustelle.sonstige. Une Zuordnung
-- « compte » ssi status ∈ (bestaetigt, manuell) ET ziel_baustelle_id non null
-- (direkt à une Baustelle) ; abgelehnt/vorschlag → pauschal (0 en direct).
create or replace function public.kosten_zuordnung_verbuchung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_zaehlt boolean;
  v_betrag numeric(12,2);
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_baustelle_id is not null then
      perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
        0, 0, 0, -old.verbucht_betrag, 0);
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    new.verbucht_baustelle_id := null;
    new.verbucht_betrag := null;
    new.verbucht_tag := null;
  end if;

  select betrag, coalesce(datum, current_date) into v_betrag, v_tag
    from public.kosten_positionen where id = new.kosten_position_id;

  v_zaehlt := new.status in ('bestaetigt', 'manuell') and new.ziel_baustelle_id is not null;

  -- a) Retirer l'ancienne comptabilisation si la cible/le montant a changé.
  if tg_op = 'UPDATE' and old.verbucht_baustelle_id is not null
     and (not v_zaehlt
          or old.verbucht_baustelle_id is distinct from new.ziel_baustelle_id
          or old.verbucht_betrag is distinct from v_betrag
          or old.verbucht_tag is distinct from v_tag) then
    perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
      0, 0, 0, -old.verbucht_betrag, 0);
    new.verbucht_baustelle_id := null;
    new.verbucht_betrag := null;
    new.verbucht_tag := null;
  end if;

  -- b) Comptabiliser la Zuordnung qui entre dans le décompte.
  if v_zaehlt and new.verbucht_baustelle_id is null then
    new.verbucht_baustelle_id := new.ziel_baustelle_id;
    new.verbucht_betrag := v_betrag;
    new.verbucht_tag := v_tag;
    perform public.agg_kosten_baustelle_delta(new.ziel_baustelle_id, v_tag,
      0, 0, 0, v_betrag, 0);
  end if;

  return new;
end $$;

drop trigger if exists trg_45_verbuchung on public.kosten_zuordnungen;
create trigger trg_45_verbuchung before insert or update or delete on public.kosten_zuordnungen
  for each row execute function public.kosten_zuordnung_verbuchung();

-- ---------------------------------------------------------------------------
-- 3) RPC — décisions du Statistiker (kosten.zuordnen). Idempotentes via
--    client_request_id ; journalisées dans event_log.
-- ---------------------------------------------------------------------------
create or replace function public.kosten_zuordnung_bestaetigen(p_zuordnung uuid, p_client_request_id text default null)
returns public.kosten_zuordnungen
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_row public.kosten_zuordnungen;
begin
  if not public.authorize('kosten.zuordnen') then
    raise exception 'Keine Berechtigung (kosten.zuordnen)' using errcode = '42501';
  end if;
  update public.kosten_zuordnungen
    set status = 'bestaetigt',
        ziel_baustelle_id = vorschlag_baustelle_id,
        entschieden_von = auth.uid(), entschieden_am = now(),
        client_request_id = coalesce(client_request_id, p_client_request_id)
    where id = p_zuordnung
    returning * into v_row;
  if v_row.id is null then raise exception 'Zuordnung % nicht gefunden', p_zuordnung; end if;
  perform public.log_event('kosten.zuordnung_bestaetigt', 'kosten_zuordnungen', v_row.id,
    jsonb_build_object('baustelle_id', v_row.ziel_baustelle_id));
  return v_row;
end $$;
grant execute on function public.kosten_zuordnung_bestaetigen(uuid, text) to authenticated, service_role;

create or replace function public.kosten_zuordnung_manuell(p_zuordnung uuid, p_baustelle uuid, p_client_request_id text default null)
returns public.kosten_zuordnungen
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_row public.kosten_zuordnungen;
begin
  if not public.authorize('kosten.zuordnen') then
    raise exception 'Keine Berechtigung (kosten.zuordnen)' using errcode = '42501';
  end if;
  if p_baustelle is null then
    raise exception 'Baustelle für manuelle Zuordnung erforderlich' using errcode = '22023';
  end if;
  update public.kosten_zuordnungen
    set status = 'manuell', ziel_baustelle_id = p_baustelle,
        entschieden_von = auth.uid(), entschieden_am = now(),
        client_request_id = coalesce(client_request_id, p_client_request_id)
    where id = p_zuordnung
    returning * into v_row;
  if v_row.id is null then raise exception 'Zuordnung % nicht gefunden', p_zuordnung; end if;
  perform public.log_event('kosten.zuordnung_manuell', 'kosten_zuordnungen', v_row.id,
    jsonb_build_object('baustelle_id', p_baustelle));
  return v_row;
end $$;
grant execute on function public.kosten_zuordnung_manuell(uuid, uuid, text) to authenticated, service_role;

create or replace function public.kosten_zuordnung_ablehnen(p_zuordnung uuid, p_client_request_id text default null)
returns public.kosten_zuordnungen
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare v_row public.kosten_zuordnungen;
begin
  if not public.authorize('kosten.zuordnen') then
    raise exception 'Keine Berechtigung (kosten.zuordnen)' using errcode = '42501';
  end if;
  update public.kosten_zuordnungen
    set status = 'abgelehnt', ziel_baustelle_id = null,
        entschieden_von = auth.uid(), entschieden_am = now(),
        client_request_id = coalesce(client_request_id, p_client_request_id)
    where id = p_zuordnung
    returning * into v_row;
  if v_row.id is null then raise exception 'Zuordnung % nicht gefunden', p_zuordnung; end if;
  perform public.log_event('kosten.zuordnung_abgelehnt', 'kosten_zuordnungen', v_row.id, '{}'::jsonb);
  return v_row;
end $$;
grant execute on function public.kosten_zuordnung_ablehnen(uuid, text) to authenticated, service_role;

-- ---------------------------------------------------------------------------
-- 4) Erlös depuis les Rechnung-Zuordnungen CONFIRMÉES (P4) → agg.erloes.
--    Trigger additif : n'entre en compte que quand bestaetigt_am est posé
--    (Vorschlag confirmé par le LN-Manager). Mémoire verbucht_* pour un delta
--    fiable (via ADD COLUMN, sans toucher la logique P4).
-- ---------------------------------------------------------------------------
alter table public.rechnung_zuordnungen
  add column if not exists verbucht_baustelle_id uuid references public.baustellen (id) on delete set null;
alter table public.rechnung_zuordnungen add column if not exists verbucht_erloes numeric(12,2);
alter table public.rechnung_zuordnungen add column if not exists verbucht_tag date;

create or replace function public.rechnung_zuordnung_erloes()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_zaehlt boolean;
  v_betrag numeric(12,2);
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_baustelle_id is not null then
      perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
        0, 0, 0, 0, -old.verbucht_erloes);
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    new.verbucht_baustelle_id := null;
    new.verbucht_erloes := null;
    new.verbucht_tag := null;
  end if;

  -- Montant : part imputée (multi-chantiers) sinon le montant de la Rechnung.
  select coalesce(new.betrag_anteil, r.betrag, 0), coalesce(r.datum, current_date)
    into v_betrag, v_tag
    from public.rechnungen r where r.id = new.rechnung_id;

  v_zaehlt := new.bestaetigt_am is not null and new.baustelle_id is not null and coalesce(v_betrag,0) <> 0;

  if tg_op = 'UPDATE' and old.verbucht_baustelle_id is not null
     and (not v_zaehlt
          or old.verbucht_baustelle_id is distinct from new.baustelle_id
          or old.verbucht_erloes is distinct from v_betrag
          or old.verbucht_tag is distinct from v_tag) then
    perform public.agg_kosten_baustelle_delta(old.verbucht_baustelle_id, old.verbucht_tag,
      0, 0, 0, 0, -old.verbucht_erloes);
    new.verbucht_baustelle_id := null;
    new.verbucht_erloes := null;
    new.verbucht_tag := null;
  end if;

  if v_zaehlt and new.verbucht_baustelle_id is null then
    new.verbucht_baustelle_id := new.baustelle_id;
    new.verbucht_erloes := v_betrag;
    new.verbucht_tag := v_tag;
    perform public.agg_kosten_baustelle_delta(new.baustelle_id, v_tag, 0, 0, 0, 0, v_betrag);
  end if;

  return new;
end $$;

drop trigger if exists trg_45_erloes on public.rechnung_zuordnungen;
create trigger trg_45_erloes before insert or update or delete on public.rechnung_zuordnungen
  for each row execute function public.rechnung_zuordnung_erloes();

-- ---------------------------------------------------------------------------
-- 5) Kraftstoff je Baustelle (§64 : le tank d'une Baustelle → CETTE Baustelle).
--    Trigger additif sur kraftstoff_anfragen : les Anfragen genehmigt LIÉES à
--    une Schicht alimentent agg_kosten_baustelle.kraftstoff de la Baustelle du
--    Schicht. Les Besondere Fahrten (sans Schicht) restent hors agg → elles
--    sont pauschalisées dans la vue (redistribuées sur tous les chantiers).
--    Colonnes verbucht_* dédiées (n'interfèrent pas avec la verbuchung P3).
-- ---------------------------------------------------------------------------
alter table public.kraftstoff_anfragen
  add column if not exists verbucht_bs_id uuid references public.baustellen (id) on delete set null;
alter table public.kraftstoff_anfragen add column if not exists verbucht_bs_betrag numeric(12,2);
alter table public.kraftstoff_anfragen add column if not exists verbucht_bs_tag date;

create or replace function public.kraftstoff_baustelle_verbuchung()
returns trigger
language plpgsql
security definer set search_path = public, pg_temp
as $$
declare
  v_zaehlt boolean;
  v_bs     uuid;
  v_tag    date;
begin
  if tg_op = 'DELETE' then
    if old.verbucht_bs_id is not null then
      perform public.agg_kosten_baustelle_delta(old.verbucht_bs_id, old.verbucht_bs_tag,
        0, -old.verbucht_bs_betrag, 0, 0, 0);
    end if;
    return old;
  end if;

  if tg_op = 'INSERT' then
    new.verbucht_bs_id := null;
    new.verbucht_bs_betrag := null;
    new.verbucht_bs_tag := null;
  end if;

  -- Baustelle + jour depuis la Schicht (Besonderheit → pas de Baustelle ici).
  if new.schicht_id is not null then
    select baustelle_id, datum into v_bs, v_tag from public.schichten where id = new.schicht_id;
  end if;

  v_zaehlt := new.schicht_id is not null and v_bs is not null
          and new.status in ('angenommen', 'ausgezahlt', 'beleg_erhalten', 'abgeschlossen')
          and new.betrag_freigegeben is not null;

  if tg_op = 'UPDATE' and old.verbucht_bs_id is not null
     and (not v_zaehlt
          or old.verbucht_bs_id is distinct from v_bs
          or old.verbucht_bs_betrag is distinct from new.betrag_freigegeben
          or old.verbucht_bs_tag is distinct from v_tag) then
    perform public.agg_kosten_baustelle_delta(old.verbucht_bs_id, old.verbucht_bs_tag,
      0, -old.verbucht_bs_betrag, 0, 0, 0);
    new.verbucht_bs_id := null;
    new.verbucht_bs_betrag := null;
    new.verbucht_bs_tag := null;
  end if;

  if v_zaehlt and new.verbucht_bs_id is null then
    new.verbucht_bs_id := v_bs;
    new.verbucht_bs_betrag := new.betrag_freigegeben;
    new.verbucht_bs_tag := coalesce(v_tag, new.created_at::date);
    perform public.agg_kosten_baustelle_delta(v_bs, new.verbucht_bs_tag,
      0, new.betrag_freigegeben, 0, 0, 0);
  end if;

  return new;
end $$;

drop trigger if exists trg_25_kosten_baustelle on public.kraftstoff_anfragen;
create trigger trg_25_kosten_baustelle before insert or update or delete on public.kraftstoff_anfragen
  for each row execute function public.kraftstoff_baustelle_verbuchung();

-- ---------------------------------------------------------------------------
-- 6) Vue stats_rentabilitaet_baustelle — rentabilité + Pauschal-Umlage.
--    Le pool pauschal = carburant des Besondere Fahrten (agg_kraftstoff.
--    besonderheiten_kosten) redistribué à parts égales sur les Baustellen
--    ayant de l'activité (clé simple côté serveur ; le client applique
--    pro_kopf_tag). Colonne « pauschal_umlage » = traçabilité (§64).
--    Réservée rentabilitaet.select (§3.4 stats_voll).
-- ---------------------------------------------------------------------------
create or replace view public.stats_rentabilitaet_baustelle
with (security_barrier = true) as
with basis as (
  select a.baustelle_id,
         sum(a.lohn)       as lohn,
         sum(a.kraftstoff) as kraftstoff,
         sum(a.material)   as material,
         sum(a.sonstige)   as sonstige,
         sum(a.erloes)     as erloes,
         min(a.tag)        as von,
         max(a.tag)        as bis
  from public.agg_kosten_baustelle a
  group by a.baustelle_id
),
pool as (
  select coalesce(sum(besonderheiten_kosten), 0) as betrag from public.agg_kraftstoff
),
anz as (select greatest(count(*), 1) as n from basis)
select
  b.baustelle_id,
  bs.name  as baustelle,
  bs.kunde as kunde,
  b.lohn, b.kraftstoff, b.material, b.sonstige, b.erloes,
  round((select betrag from pool) / (select n from anz), 2) as pauschal_umlage,
  (b.lohn + b.kraftstoff + b.material + b.sonstige
    + round((select betrag from pool) / (select n from anz), 2)) as kosten,
  (b.erloes
    - (b.lohn + b.kraftstoff + b.material + b.sonstige
       + round((select betrag from pool) / (select n from anz), 2))) as gewinn,
  b.von, b.bis
from basis b
join public.baustellen bs on bs.id = b.baustelle_id
where public.authorize('rentabilitaet.select');
grant select on public.stats_rentabilitaet_baustelle to authenticated;
comment on view public.stats_rentabilitaet_baustelle is
  'Rentabilité par chantier (§20) : Kosten (Lohn/Kraftstoff/Material/sonstige + Pauschal-Umlage carburant) vs Erlös → gewinn/marge. Pauschal-Umlage = Besondere Fahrten redistribuées (§64), traçable. rentabilitaet.select.';

-- ---------------------------------------------------------------------------
-- 7) Triggers techniques (updated_at + audit) + RLS.
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.kosten_zuordnungen;
create trigger trg_90_updated_at before update on public.kosten_zuordnungen
  for each row execute function public.setze_updated_at();
drop trigger if exists trg_99_audit on public.kosten_zuordnungen;
create trigger trg_99_audit after insert or update or delete on public.kosten_zuordnungen
  for each row execute function public.audit_zeile();
-- Pas d'audit sur agg_kosten_baustelle (agrégat dérivé).

alter table public.agg_kosten_baustelle enable row level security;
alter table public.kosten_zuordnungen   enable row level security;

-- agg_kosten_baustelle : AUCUNE policy (§3.4 — lecture via la vue rentabilité).

-- kosten_zuordnungen : lecture kosten.select (Statistiker/Verwaltung/direction) ;
-- écriture par les RPC security definer uniquement (pas de policy write client).
drop policy if exists kosten_zuordnungen_select on public.kosten_zuordnungen;
create policy kosten_zuordnungen_select on public.kosten_zuordnungen
  for select to authenticated using ((select public.authorize('kosten.select')));

-- ---------------------------------------------------------------------------
-- 8) GRANTs — SELECT (l'écriture passe par les RPC) ; service_role : tout.
-- ---------------------------------------------------------------------------
grant select on public.kosten_zuordnungen to authenticated;
grant all on public.kosten_zuordnungen, public.agg_kosten_baustelle to service_role;

-- >>>>>>>>>>>>>>>>>>>> 20260718990000_seed_config.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- seed.sql — P1 : données standard (PLAN-V2.md §3 + app_config par défaut)
-- =============================================================================
-- Idempotent (ON CONFLICT DO NOTHING) : rejouable sans effet de bord.
-- Ces matrices sont des DONNÉES : Admin/GF/Teamleiter les modifient dans
-- l'app (chaque modification journalisée dans event_log).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) role_permissions — matrice rôle → permission (§3.3, §3.4).
--    Rappel : tous les rôles Dispo ont la lecture du Planung + des stats de
--    leur niveau ; le Mitarbeiter passe par les policies « propres lignes »
--    (pas par plan.select).
-- ---------------------------------------------------------------------------

-- Lecture du planning (baustellen/schichten/zuweisungen/ansprechpartner/checkins)
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.select'),
  ('geschaeftsfuehrung', 'plan.select'),
  ('teamleiter',         'plan.select'),
  ('einsatzplaner',      'plan.select'),
  ('einsatzleiter',      'plan.select'),
  ('statistiker',        'plan.select'),
  ('kraftstoff',         'plan.select'),
  ('fuhrpark',           'plan.select'),
  ('verwaltung',         'plan.select'),
  ('lohn',               'plan.select'),
  ('materialwirtschaft', 'plan.select'),
  ('ln_manager',         'plan.select')
on conflict do nothing;

-- Écriture du planning (UPDATE schichten/zuweisungen — raffinée colonne par
-- colonne via plan_spalten_rechte). Les rôles « une colonne » (kraftstoff,
-- fuhrpark, materialwirtschaft, ln_manager) ont besoin de plan.write pour
-- passer la RLS, le trigger trg_00_spalten_check fait le tri.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.write'),
  ('geschaeftsfuehrung', 'plan.write'),
  ('teamleiter',         'plan.write'),
  ('einsatzplaner',      'plan.write'),
  ('einsatzleiter',      'plan.write'),
  ('kraftstoff',         'plan.write'),
  ('fuhrpark',           'plan.write'),
  ('materialwirtschaft', 'plan.write'),
  ('ln_manager',         'plan.write')
on conflict do nothing;

-- Création/suppression de Schichten & Zuweisungen (structure du planning).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.anlegen'),
  ('geschaeftsfuehrung', 'plan.anlegen'),
  ('teamleiter',         'plan.anlegen'),
  ('einsatzplaner',      'plan.anlegen'),
  ('einsatzleiter',      'plan.anlegen')
on conflict do nothing;

-- Baustellen & Ansprechpartner.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'baustellen.write'),
  ('geschaeftsfuehrung', 'baustellen.write'),
  ('teamleiter',         'baustellen.write'),
  ('einsatzplaner',      'baustellen.write'),
  ('einsatzleiter',      'baustellen.write')
on conflict do nothing;

-- Fiches Mitarbeiter : lecture Dispo, écriture Verwaltung/Admin/GF (§7 cahier).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'mitarbeiter.select'),
  ('geschaeftsfuehrung', 'mitarbeiter.select'),
  ('teamleiter',         'mitarbeiter.select'),
  ('einsatzplaner',      'mitarbeiter.select'),
  ('einsatzleiter',      'mitarbeiter.select'),
  ('statistiker',        'mitarbeiter.select'),
  ('kraftstoff',         'mitarbeiter.select'),
  ('fuhrpark',           'mitarbeiter.select'),
  ('verwaltung',         'mitarbeiter.select'),
  ('lohn',               'mitarbeiter.select'),
  ('materialwirtschaft', 'mitarbeiter.select'),
  ('ln_manager',         'mitarbeiter.select'),
  ('administrator',      'mitarbeiter.write'),
  ('geschaeftsfuehrung', 'mitarbeiter.write'),
  ('verwaltung',         'mitarbeiter.write')
on conflict do nothing;

-- Presence : lecture planification + Verwaltung + Lohn ; traitement
-- (genehmigen/ablehnen) Verwaltung, Teamleiter, GF, Admin.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'presence.select'),
  ('geschaeftsfuehrung', 'presence.select'),
  ('teamleiter',         'presence.select'),
  ('einsatzplaner',      'presence.select'),
  ('einsatzleiter',      'presence.select'),
  ('verwaltung',         'presence.select'),
  ('lohn',               'presence.select'),
  ('administrator',      'presence.write'),
  ('geschaeftsfuehrung', 'presence.write'),
  ('teamleiter',         'presence.write'),
  ('verwaltung',         'presence.write')
on conflict do nothing;

-- Urlaub-Konto : géré par la Verwaltung (§23), consulté par Lohn/direction.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'urlaub.select'),
  ('geschaeftsfuehrung', 'urlaub.select'),
  ('teamleiter',         'urlaub.select'),
  ('verwaltung',         'urlaub.select'),
  ('lohn',               'urlaub.select'),
  ('administrator',      'urlaub.write'),
  ('verwaltung',         'urlaub.write')
on conflict do nothing;

-- Planungs-Fälle : visibles Einsatzleiter + Admin/GF/Teamleiter (§2.2) ;
-- décision par l'Einsatzleiter (et la direction).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'planungsfaelle.select'),
  ('geschaeftsfuehrung', 'planungsfaelle.select'),
  ('teamleiter',         'planungsfaelle.select'),
  ('einsatzleiter',      'planungsfaelle.select'),
  ('administrator',      'planungsfaelle.schreiben'),
  ('geschaeftsfuehrung', 'planungsfaelle.schreiben'),
  ('teamleiter',         'planungsfaelle.schreiben'),
  ('einsatzleiter',      'planungsfaelle.schreiben')
on conflict do nothing;

-- Matériel : lecture Dispo (aucun montant) ; l'Einsatzleiter (et
-- l'Einsatzplaner/direction) PLANIFIE ; la Materialwirtschaft gère les
-- STATUTS du matériel planifié (amendement 17.07.2026) + le catalogue/stock.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'material.select'),
  ('geschaeftsfuehrung', 'material.select'),
  ('teamleiter',         'material.select'),
  ('einsatzplaner',      'material.select'),
  ('einsatzleiter',      'material.select'),
  ('statistiker',        'material.select'),
  ('kraftstoff',         'material.select'),
  ('fuhrpark',           'material.select'),
  ('verwaltung',         'material.select'),
  ('lohn',               'material.select'),
  ('materialwirtschaft', 'material.select'),
  ('ln_manager',         'material.select'),
  ('administrator',      'material.planen'),
  ('geschaeftsfuehrung', 'material.planen'),
  ('teamleiter',         'material.planen'),
  ('einsatzplaner',      'material.planen'),
  ('einsatzleiter',      'material.planen'),
  ('materialwirtschaft', 'material.status'),
  ('administrator',      'material.katalog.write'),
  ('materialwirtschaft', 'material.katalog.write')
on conflict do nothing;

-- Config runtime : écriture Admin/GF.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'config.write'),
  ('geschaeftsfuehrung', 'config.write')
on conflict do nothing;

-- Matrices de droits : modifiables par Admin/GF/Teamleiter (§3.2.3).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'rechte.write'),
  ('geschaeftsfuehrung', 'rechte.write'),
  ('teamleiter',         'rechte.write')
on conflict do nothing;

-- Verlauf global (event_log) : Administrator, GF/Chefin, Teamleiter (§2.9).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'verlauf.select'),
  ('geschaeftsfuehrung', 'verlauf.select'),
  ('teamleiter',         'verlauf.select')
on conflict do nothing;

-- P2 — Retours WhatsApp (§19 du cahier) : saisie par les profils de
-- planification, VALIDATION par l'Einsatzleiter (et la direction) ; la file
-- est lisible par ces mêmes profils Dispo.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'whatsapp.erfassen'),
  ('geschaeftsfuehrung', 'whatsapp.erfassen'),
  ('teamleiter',         'whatsapp.erfassen'),
  ('einsatzplaner',      'whatsapp.erfassen'),
  ('einsatzleiter',      'whatsapp.erfassen'),
  ('administrator',      'whatsapp.validieren'),
  ('geschaeftsfuehrung', 'whatsapp.validieren'),
  ('teamleiter',         'whatsapp.validieren'),
  ('einsatzleiter',      'whatsapp.validieren'),
  ('administrator',      'whatsapp.select'),
  ('geschaeftsfuehrung', 'whatsapp.select'),
  ('teamleiter',         'whatsapp.select'),
  ('einsatzplaner',      'whatsapp.select'),
  ('einsatzleiter',      'whatsapp.select')
on conflict do nothing;

-- P2 — Erinnerungen : lecture Dispo (vue « qui n'a pas répondu » de
-- l'Einsatzplaner, escalades Teamleiter). Écriture : système uniquement.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'erinnerungen.select'),
  ('geschaeftsfuehrung', 'erinnerungen.select'),
  ('teamleiter',         'erinnerungen.select'),
  ('einsatzplaner',      'erinnerungen.select'),
  ('einsatzleiter',      'erinnerungen.select')
on conflict do nothing;

-- P3 — Kraftstoff (§2.3, cahier §15) : le gestionnaire kraftstoff traite
-- (rw via RPC) ; montants überwacht en LECTURE par GF/Teamleiter/Statistiker/
-- Admin ; le Mitarbeiter passe par les policies « propres lignes ».
insert into public.role_permissions (rolle, permission) values
  ('kraftstoff',         'kraftstoff.select'),
  ('administrator',      'kraftstoff.select'),
  ('geschaeftsfuehrung', 'kraftstoff.select'),
  ('teamleiter',         'kraftstoff.select'),
  ('statistiker',        'kraftstoff.select'),
  ('kraftstoff',         'kraftstoff.bearbeiten'),
  ('administrator',      'kraftstoff.bearbeiten')
on conflict do nothing;

-- P3 — Fuhrpark (§2.3, cahier §6/§7) : fuhrpark rw sur fahrzeuge* ; la
-- Verwaltung saisit les fahrzeug_kosten ; lecture Fuhrpark/Verwaltung/
-- direction/Statistiker/Kraftstoff. (La table fahrzeuge elle-même est
-- lisible par tout compte connecté : le MA choisit sa voiture à l'Anfrage.)
insert into public.role_permissions (rolle, permission) values
  ('fuhrpark',           'fuhrpark.select'),
  ('verwaltung',         'fuhrpark.select'),
  ('administrator',      'fuhrpark.select'),
  ('geschaeftsfuehrung', 'fuhrpark.select'),
  ('teamleiter',         'fuhrpark.select'),
  ('statistiker',        'fuhrpark.select'),
  ('kraftstoff',         'fuhrpark.select'),
  ('fuhrpark',           'fuhrpark.write'),
  ('administrator',      'fuhrpark.write'),
  ('fuhrpark',           'fuhrpark.kosten.write'),
  ('verwaltung',         'fuhrpark.kosten.write'),
  ('administrator',      'fuhrpark.kosten.write')
on conflict do nothing;

-- P3 — dateien : les rôles de traitement voient tout le registre ; chacun
-- voit par ailleurs ses propres uploads (policy). Le LN-Management reçoit
-- aussi les Tankbelege et gère ses fichiers (« Speicher », Wortlaut §P4).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'dateien.select'),
  ('geschaeftsfuehrung', 'dateien.select'),
  ('teamleiter',         'dateien.select'),
  ('kraftstoff',         'dateien.select'),
  ('fuhrpark',           'dateien.select'),
  ('verwaltung',         'dateien.select'),
  ('ln_manager',         'dateien.select')
on conflict do nothing;

-- P4 — LN & Rechnungen (§2.4, cahier §12/§13/§14) : le ln_manager traite
-- (rw via RPC) leistungsnachweise/rechnungen/zuordnungen ; lecture (ro) pour
-- GF/Chefin, Teamleiter, Statistiker (rentabilité) et Admin. Le Sakra passe
-- par les policies « propres lignes » (sakra_mitarbeiter_id). L'escalade des
-- rejets répétés vise le Teamleiter (décision actée) ; le rôle existe côté v2.
insert into public.role_permissions (rolle, permission) values
  ('ln_manager',         'ln.select'),
  ('administrator',      'ln.select'),
  ('geschaeftsfuehrung', 'ln.select'),
  ('teamleiter',         'ln.select'),
  ('statistiker',        'ln.select'),
  ('ln_manager',         'ln.bearbeiten'),
  ('administrator',      'ln.bearbeiten')
on conflict do nothing;

-- P5 — Registre documentaire (§2.5). Catalogue lisible par tous (formulaires) ;
-- documents non-médicaux : lecture Verwaltung/direction + MA propriétaire (policy),
-- médicaux : Verwaltung/GF/Admin avec accès fichier LOGGÉ (RPC) ; métadonnées
-- (ablauf_am) pour l'Einsatzleiter (suivi planbar + alertes J-30/J-7).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'dokumente.select'),
  ('administrator',      'dokumente.select'),
  ('geschaeftsfuehrung', 'dokumente.select'),
  ('verwaltung',         'dokumente.write'),
  ('administrator',      'dokumente.write'),
  ('verwaltung',         'dokumente.medizinisch.select'),
  ('administrator',      'dokumente.medizinisch.select'),
  ('geschaeftsfuehrung', 'dokumente.medizinisch.select'),
  ('einsatzleiter',      'dokumente.meta.select'),
  ('teamleiter',         'dokumente.meta.select'),
  ('verwaltung',         'dokumente.meta.select'),
  ('administrator',      'dokumente.meta.select'),
  ('geschaeftsfuehrung', 'dokumente.meta.select')
on conflict do nothing;

-- P5 — Schulungen (§2.5) : gérées par la Verwaltung, kosten remontent au Statistiker.
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'schulungen.select'),
  ('administrator',      'schulungen.select'),
  ('geschaeftsfuehrung', 'schulungen.select'),
  ('teamleiter',         'schulungen.select'),
  ('statistiker',        'schulungen.select'),
  ('verwaltung',         'schulungen.write'),
  ('administrator',      'schulungen.write')
on conflict do nothing;

-- P5 — kosten_positionen (§2.5, correction N2) : la Verwaltung saisit les
-- catégories standard ; le Statistiker consolide + catégories libres (flexible).
insert into public.role_permissions (rolle, permission) values
  ('statistiker',        'kosten.select'),
  ('verwaltung',         'kosten.select'),
  ('geschaeftsfuehrung', 'kosten.select'),
  ('teamleiter',         'kosten.select'),
  ('administrator',      'kosten.select'),
  ('verwaltung',         'kosten.write'),
  ('statistiker',        'kosten.write'),
  ('administrator',      'kosten.write')
on conflict do nothing;

-- P7 — Statistiker (§20/§64) : Zuordnung des Kosten qui remontent (accepter le
-- Vorschlag / refuser / manuell) réservée au Statistiker + Admin ; la vue de
-- rentabilité par chantier (stats_voll, §3.4) est lisible par Statistiker/Lohn/
-- GF/Teamleiter/Admin.
insert into public.role_permissions (rolle, permission) values
  ('statistiker',        'kosten.zuordnen'),
  ('administrator',      'kosten.zuordnen'),
  ('statistiker',        'rentabilitaet.select'),
  ('lohn',               'rentabilitaet.select'),
  ('geschaeftsfuehrung', 'rentabilitaet.select'),
  ('teamleiter',         'rentabilitaet.select'),
  ('administrator',      'rentabilitaet.select')
on conflict do nothing;

-- P5 — Notation (§2.6, §3.4) : note & Stellungnahmen visibles Einsatzleiter +
-- direction (Teamleiter/GF/Admin), JAMAIS le Mitarbeiter (DSGVO). Écriture
-- manuelle par la direction ; les triggers (definer) alimentent le reste.
insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter',      'bewertung.select'),
  ('teamleiter',         'bewertung.select'),
  ('geschaeftsfuehrung', 'bewertung.select'),
  ('administrator',      'bewertung.select'),
  ('einsatzleiter',      'bewertung.write'),
  ('teamleiter',         'bewertung.write'),
  ('geschaeftsfuehrung', 'bewertung.write'),
  ('administrator',      'bewertung.write'),
  ('einsatzleiter',      'stellungnahmen.select'),
  ('teamleiter',         'stellungnahmen.select'),
  ('geschaeftsfuehrung', 'stellungnahmen.select'),
  ('administrator',      'stellungnahmen.select'),
  ('einsatzleiter',      'stellungnahmen.write'),
  ('teamleiter',         'stellungnahmen.write'),
  ('geschaeftsfuehrung', 'stellungnahmen.write'),
  ('administrator',      'stellungnahmen.write')
on conflict do nothing;

-- P5 — Todos (§2.7, décision 18.07) : überwachung (voir TOUTES les tâches) et
-- assignation par GF/Teamleiter/Admin ; chaque profil gère les siennes (policy).
insert into public.role_permissions (rolle, permission) values
  ('geschaeftsfuehrung', 'todos.uebersicht'),
  ('teamleiter',         'todos.uebersicht'),
  ('administrator',      'todos.uebersicht'),
  ('geschaeftsfuehrung', 'todos.zuweisen'),
  ('teamleiter',         'todos.zuweisen'),
  ('administrator',      'todos.zuweisen')
on conflict do nothing;

-- P5 — Sonstige Anträge (§7 : Tausch/Vorschuss). Vorschuss → Lohn ; Tausch →
-- Einsatzleiter ; le MA dépose/voir les siens (policy « propres lignes »).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'antraege.sonstige.select'),
  ('lohn',               'antraege.sonstige.select'),
  ('einsatzleiter',      'antraege.sonstige.select'),
  ('teamleiter',         'antraege.sonstige.select'),
  ('geschaeftsfuehrung', 'antraege.sonstige.select'),
  ('administrator',      'antraege.sonstige.select'),
  ('verwaltung',         'antraege.sonstige.write'),
  ('lohn',               'antraege.sonstige.write'),
  ('einsatzleiter',      'antraege.sonstige.write'),
  ('administrator',      'antraege.sonstige.write')
on conflict do nothing;

-- P5 — DSGVO : export Art. 15 (dossier complet) réservé Verwaltung/GF/Admin (§3.5).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'dsgvo.export'),
  ('geschaeftsfuehrung', 'dsgvo.export'),
  ('administrator',      'dsgvo.export')
on conflict do nothing;

-- P6 — Chat par Schicht (§2.8, §7-P6). Le fil est réservé à ses PARTICIPANTS
-- (l'équipe du Schicht). Exception documentée §3.3 : les fils de Schicht
-- ARCHIVÉS sont lisibles par les rôles de supervision — c'est le dossier
-- chantier (Baustellen-Postfach), qui résout la contradiction onglet Chat /
-- dossier complet. Aucune écriture par ce biais (les fils archivés sont en
-- lecture seule ; la RLS nachrichten_insert reste participants-only).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'chat.archiv.select'),
  ('geschaeftsfuehrung', 'chat.archiv.select'),
  ('teamleiter',         'chat.archiv.select'),
  ('einsatzplaner',      'chat.archiv.select'),
  ('einsatzleiter',      'chat.archiv.select'),
  ('statistiker',        'chat.archiv.select'),
  ('ln_manager',         'chat.archiv.select')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 2) plan_spalten_rechte — droits d'écriture colonne par colonne (§3.2.3).
--    Standard : Einsatzplaner/-leiter (et direction) → tout, y compris le
--    matériel planifié (c'est l'Einsatzleiter qui planifie le matériel dans
--    la mosaïque — amendement 17.07.2026) ; Materialwirtschaft → statuts &
--    localisation du matériel SEULEMENT ; LN-Manager → ln/re ; Kraftstoff →
--    mit_auto + fahrzeug_id ; Fuhrpark → fahrzeug_id ; Mitarbeiter → famille
--    « status » de SA Zuweisung (bestätigen/ablehnen — la RLS le limite à ses
--    propres lignes), PAS la famille « bestaetigung_meta » (deadline_am,
--    quelle, whatsapp_validiert_von : réservée aux profils Dispo).
--    Les spalten ln/re s'appliqueront aux tables LN/RE (P4).
-- ---------------------------------------------------------------------------
insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben)
select r.rolle, s.spalte, true
from (values
  ('administrator'::public.rolle),
  ('geschaeftsfuehrung'::public.rolle),
  ('teamleiter'::public.rolle),
  ('einsatzplaner'::public.rolle),
  ('einsatzleiter'::public.rolle)
) as r (rolle)
cross join (values
  ('datum'), ('uhrzeit'), ('baustelle'), ('typ'), ('status'), ('kritisch'),
  ('notiz'), ('funktion'), ('mitarbeiter'), ('material'), ('material_status'),
  ('material_standort'), ('ln'), ('re'), ('mit_auto'), ('fahrzeug_id'),
  ('bestaetigung_meta')
) as s (spalte)
on conflict do nothing;

insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben) values
  ('materialwirtschaft', 'material_status',   true),
  ('materialwirtschaft', 'material_standort', true),
  ('ln_manager',         'ln',                true),
  ('ln_manager',         're',                true),
  ('kraftstoff',         'mit_auto',          true),
  ('kraftstoff',         'fahrzeug_id',       true),
  ('fuhrpark',           'fahrzeug_id',       true),
  ('mitarbeiter',        'status',            true)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 3) app_config — valeurs par défaut (PLAN-V2.md §2 intro).
--    Aligné sur les valeurs legacy (src/lib/lohn.js) pour zéro changement de
--    comportement : Pausenregel 5h→30/9h→45/10h→60, Zuschläge nuit 25 %
--    22:00–06:00, dimanche 50 %, férié 125 %, samedi 20 % (inactif),
--    consommation Auto 8 l/100 km, prix 2 €/l.
-- ---------------------------------------------------------------------------
insert into public.app_config (key, value) values
  -- Bestätigung des Schichten : deadline en heures, escalade des relances (§5).
  ('deadline_bestaetigung_h',        '24'),
  -- LN : escalade à partir de N rejets (§2.4) vers le rôle d'escalade.
  ('ln_eskalation_ablehnungen',      '2'),
  ('ln_eskalation_rolle',            '"teamleiter"'),
  -- Kraftstoff : consommations programmables (Auto/Bus) + prix (§2.3).
  ('kraftstoff_verbrauch_auto_l100', '8'),
  ('kraftstoff_verbrauch_bus_l100',  '12'),
  ('kraftstoff_preis_eur_l',         '2'),
  -- Tankbeleg : délai de rappel (rappels sans blocage, §5 / P3).
  ('tankbeleg_erinnerung_tage',      '14'),
  -- P2 — intervalle entre deux stufen de relance (erinnerungen_verarbeiten).
  ('erinnerung_stufen_intervall_h',  '12'),
  -- Pausenregel configurable (mêmes paliers que la v1).
  ('pausenregeln',                   '[{"ab_h":5,"pause_min":30},{"ab_h":9,"pause_min":45},{"ab_h":10,"pause_min":60}]'),
  -- Zuschläge (mêmes règles que ZUSCHLAG_DEF de la v1) — exploités en P7.
  ('zuschlaege',                     '[{"id":"z-nacht","name":"Nachtzuschlag","proz":25,"typ":"nacht","von":"22:00","bis":"06:00","tage":[],"aktiv":true},{"id":"z-so","name":"Sonntagszuschlag","proz":50,"typ":"tag","von":"","bis":"","tage":[6],"aktiv":true},{"id":"z-fei","name":"Feiertagszuschlag","proz":125,"typ":"feiertag","von":"","bis":"","tage":[],"aktiv":true},{"id":"z-sa","name":"Samstagszuschlag","proz":20,"typ":"tag","von":"","bis":"","tage":[5],"aktiv":false}]'),
  -- Règle Ausfall bezahlt (§2.7) : Zuschläge de nuit non comptés si non travaillés.
  ('ausfall_bezahlt_mit_zuschlaegen','false'),
  -- ArbZG : seuils de contrôle de charge (Ruhezeit 11 h — Radar v1).
  ('arbzg',                          '{"ruhezeit_h":11,"max_stunden_tag":10,"ziel_stunden_woche":40}'),
  -- Urlaub : déchéance du report au 31.03 (plan Kasten/v2).
  ('urlaub_uebertrag_verfall',       '"03-31"'),
  -- P5 — Notation (§2.6/§3.5) : Startwert de la note (somme pondérée bornée
  -- [0,100], transparente Art. 22) + delta appliqué à un Verursacher de Stellungnahme.
  ('zuverlaessigkeit_start',         '100'),
  ('bewertung_delta_stellungnahme',  '-5'),
  -- Feature flags v2 : bascule par domaine read_from tables|kv (§6) — tout
  -- reste sur le KV tant que la migration du domaine n'est pas coupée.
  ('read_from',                      '{"planung":"kv","kraftstoff":"kv","ln":"kv","lohn":"kv","material":"kv","verwaltung":"kv","chat":"kv"}')
on conflict do nothing;

-- >>>>>>>>>>>>>>>>>>>> 20260718991000_auth_hook_user_role.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- 20260718991000_auth_hook_user_role.sql
-- Custom Access Token Hook : copie profiles.rolle dans le claim JWT "user_role"
-- (source de vérité des RLS via authorize()/jwt_rolle()). À ACTIVER ensuite dans
-- le dashboard : Authentication → Hooks → Customize Access Token (JWT) Claims →
-- sélectionner public.custom_access_token_hook.
-- Idempotent + inoffensif sur PGlite (les GRANT à supabase_auth_admin y sont
-- capturés car ce rôle n'existe que sur le vrai Supabase).
-- =============================================================================

create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
as $$
declare
  claims  jsonb;
  v_rolle text;
begin
  -- rôle applicatif de l'utilisateur (profiles.rolle)
  select rolle::text into v_rolle
    from public.profiles
   where id = (event ->> 'user_id')::uuid;

  claims := coalesce(event -> 'claims', '{}'::jsonb);
  if v_rolle is not null then
    claims := jsonb_set(claims, '{user_role}', to_jsonb(v_rolle));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

-- Droits : seul le rôle interne d'Auth peut exécuter le hook et lire profiles.
-- (Sur PGlite, supabase_auth_admin n'existe pas → on capture l'erreur.)
do $$
begin
  grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
  grant select on table public.profiles to supabase_auth_admin;
exception when undefined_object then null;
end $$;

do $$
begin
  revoke execute on function public.custom_access_token_hook(jsonb) from authenticated, anon, public;
exception when others then null;
end $$;

-- >>>>>>>>>>>>>>>>>>>> 20260719000000_p8_profiles_droles.sql <<<<<<<<<<<<<<<<<<<<

-- ---------------------------------------------------------------------------
--  Multi-profils par compte (Wortlaut 18.07 : « le multiple profil pour un
--  email »). Un compte Disposition peut porter PLUSIEURS rôles : après la
--  connexion, une page de choix du profil s'affiche (client : ProfilWahl +
--  droleListe()). `drole` reste le rôle par défaut/repli ; `droles` est la
--  liste complète (vide = utiliser drole).
--
--  Idempotent (ADD COLUMN IF NOT EXISTS) : sûr à rejouer et no-op si déjà là.
-- ---------------------------------------------------------------------------
alter table public.profiles
  add column if not exists droles text[] not null default '{}';

comment on column public.profiles.droles is
  'Multi-profils : rôles Disposition de ce compte. Vide → utiliser drole. Le client lit droles sinon [drole] (voir droleListe()).';

-- >>>>>>>>>>>>>>>>>>>> seed.sql <<<<<<<<<<<<<<<<<<<<

-- =============================================================================
-- seed.sql — P1 : données standard (PLAN-V2.md §3 + app_config par défaut)
-- =============================================================================
-- Idempotent (ON CONFLICT DO NOTHING) : rejouable sans effet de bord.
-- Ces matrices sont des DONNÉES : Admin/GF/Teamleiter les modifient dans
-- l'app (chaque modification journalisée dans event_log).
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) role_permissions — matrice rôle → permission (§3.3, §3.4).
--    Rappel : tous les rôles Dispo ont la lecture du Planung + des stats de
--    leur niveau ; le Mitarbeiter passe par les policies « propres lignes »
--    (pas par plan.select).
-- ---------------------------------------------------------------------------

-- Lecture du planning (baustellen/schichten/zuweisungen/ansprechpartner/checkins)
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.select'),
  ('geschaeftsfuehrung', 'plan.select'),
  ('teamleiter',         'plan.select'),
  ('einsatzplaner',      'plan.select'),
  ('einsatzleiter',      'plan.select'),
  ('statistiker',        'plan.select'),
  ('kraftstoff',         'plan.select'),
  ('fuhrpark',           'plan.select'),
  ('verwaltung',         'plan.select'),
  ('lohn',               'plan.select'),
  ('materialwirtschaft', 'plan.select'),
  ('ln_manager',         'plan.select')
on conflict do nothing;

-- Écriture du planning (UPDATE schichten/zuweisungen — raffinée colonne par
-- colonne via plan_spalten_rechte). Les rôles « une colonne » (kraftstoff,
-- fuhrpark, materialwirtschaft, ln_manager) ont besoin de plan.write pour
-- passer la RLS, le trigger trg_00_spalten_check fait le tri.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.write'),
  ('geschaeftsfuehrung', 'plan.write'),
  ('teamleiter',         'plan.write'),
  ('einsatzplaner',      'plan.write'),
  ('einsatzleiter',      'plan.write'),
  ('kraftstoff',         'plan.write'),
  ('fuhrpark',           'plan.write'),
  ('materialwirtschaft', 'plan.write'),
  ('ln_manager',         'plan.write')
on conflict do nothing;

-- Création/suppression de Schichten & Zuweisungen (structure du planning).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'plan.anlegen'),
  ('geschaeftsfuehrung', 'plan.anlegen'),
  ('teamleiter',         'plan.anlegen'),
  ('einsatzplaner',      'plan.anlegen'),
  ('einsatzleiter',      'plan.anlegen')
on conflict do nothing;

-- Baustellen & Ansprechpartner.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'baustellen.write'),
  ('geschaeftsfuehrung', 'baustellen.write'),
  ('teamleiter',         'baustellen.write'),
  ('einsatzplaner',      'baustellen.write'),
  ('einsatzleiter',      'baustellen.write')
on conflict do nothing;

-- Fiches Mitarbeiter : lecture Dispo, écriture Verwaltung/Admin/GF (§7 cahier).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'mitarbeiter.select'),
  ('geschaeftsfuehrung', 'mitarbeiter.select'),
  ('teamleiter',         'mitarbeiter.select'),
  ('einsatzplaner',      'mitarbeiter.select'),
  ('einsatzleiter',      'mitarbeiter.select'),
  ('statistiker',        'mitarbeiter.select'),
  ('kraftstoff',         'mitarbeiter.select'),
  ('fuhrpark',           'mitarbeiter.select'),
  ('verwaltung',         'mitarbeiter.select'),
  ('lohn',               'mitarbeiter.select'),
  ('materialwirtschaft', 'mitarbeiter.select'),
  ('ln_manager',         'mitarbeiter.select'),
  ('administrator',      'mitarbeiter.write'),
  ('geschaeftsfuehrung', 'mitarbeiter.write'),
  ('verwaltung',         'mitarbeiter.write')
on conflict do nothing;

-- Presence : lecture planification + Verwaltung + Lohn ; traitement
-- (genehmigen/ablehnen) Verwaltung, Teamleiter, GF, Admin.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'presence.select'),
  ('geschaeftsfuehrung', 'presence.select'),
  ('teamleiter',         'presence.select'),
  ('einsatzplaner',      'presence.select'),
  ('einsatzleiter',      'presence.select'),
  ('verwaltung',         'presence.select'),
  ('lohn',               'presence.select'),
  ('administrator',      'presence.write'),
  ('geschaeftsfuehrung', 'presence.write'),
  ('teamleiter',         'presence.write'),
  ('verwaltung',         'presence.write')
on conflict do nothing;

-- Urlaub-Konto : géré par la Verwaltung (§23), consulté par Lohn/direction.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'urlaub.select'),
  ('geschaeftsfuehrung', 'urlaub.select'),
  ('teamleiter',         'urlaub.select'),
  ('verwaltung',         'urlaub.select'),
  ('lohn',               'urlaub.select'),
  ('administrator',      'urlaub.write'),
  ('verwaltung',         'urlaub.write')
on conflict do nothing;

-- Planungs-Fälle : visibles Einsatzleiter + Admin/GF/Teamleiter (§2.2) ;
-- décision par l'Einsatzleiter (et la direction).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'planungsfaelle.select'),
  ('geschaeftsfuehrung', 'planungsfaelle.select'),
  ('teamleiter',         'planungsfaelle.select'),
  ('einsatzleiter',      'planungsfaelle.select'),
  ('administrator',      'planungsfaelle.schreiben'),
  ('geschaeftsfuehrung', 'planungsfaelle.schreiben'),
  ('teamleiter',         'planungsfaelle.schreiben'),
  ('einsatzleiter',      'planungsfaelle.schreiben')
on conflict do nothing;

-- Matériel : lecture Dispo (aucun montant) ; l'Einsatzleiter (et
-- l'Einsatzplaner/direction) PLANIFIE ; la Materialwirtschaft gère les
-- STATUTS du matériel planifié (amendement 17.07.2026) + le catalogue/stock.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'material.select'),
  ('geschaeftsfuehrung', 'material.select'),
  ('teamleiter',         'material.select'),
  ('einsatzplaner',      'material.select'),
  ('einsatzleiter',      'material.select'),
  ('statistiker',        'material.select'),
  ('kraftstoff',         'material.select'),
  ('fuhrpark',           'material.select'),
  ('verwaltung',         'material.select'),
  ('lohn',               'material.select'),
  ('materialwirtschaft', 'material.select'),
  ('ln_manager',         'material.select'),
  ('administrator',      'material.planen'),
  ('geschaeftsfuehrung', 'material.planen'),
  ('teamleiter',         'material.planen'),
  ('einsatzplaner',      'material.planen'),
  ('einsatzleiter',      'material.planen'),
  ('materialwirtschaft', 'material.status'),
  ('administrator',      'material.katalog.write'),
  ('materialwirtschaft', 'material.katalog.write')
on conflict do nothing;

-- Config runtime : écriture Admin/GF.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'config.write'),
  ('geschaeftsfuehrung', 'config.write')
on conflict do nothing;

-- Matrices de droits : modifiables par Admin/GF/Teamleiter (§3.2.3).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'rechte.write'),
  ('geschaeftsfuehrung', 'rechte.write'),
  ('teamleiter',         'rechte.write')
on conflict do nothing;

-- Verlauf global (event_log) : Administrator, GF/Chefin, Teamleiter (§2.9).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'verlauf.select'),
  ('geschaeftsfuehrung', 'verlauf.select'),
  ('teamleiter',         'verlauf.select')
on conflict do nothing;

-- P2 — Retours WhatsApp (§19 du cahier) : saisie par les profils de
-- planification, VALIDATION par l'Einsatzleiter (et la direction) ; la file
-- est lisible par ces mêmes profils Dispo.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'whatsapp.erfassen'),
  ('geschaeftsfuehrung', 'whatsapp.erfassen'),
  ('teamleiter',         'whatsapp.erfassen'),
  ('einsatzplaner',      'whatsapp.erfassen'),
  ('einsatzleiter',      'whatsapp.erfassen'),
  ('administrator',      'whatsapp.validieren'),
  ('geschaeftsfuehrung', 'whatsapp.validieren'),
  ('teamleiter',         'whatsapp.validieren'),
  ('einsatzleiter',      'whatsapp.validieren'),
  ('administrator',      'whatsapp.select'),
  ('geschaeftsfuehrung', 'whatsapp.select'),
  ('teamleiter',         'whatsapp.select'),
  ('einsatzplaner',      'whatsapp.select'),
  ('einsatzleiter',      'whatsapp.select')
on conflict do nothing;

-- P2 — Erinnerungen : lecture Dispo (vue « qui n'a pas répondu » de
-- l'Einsatzplaner, escalades Teamleiter). Écriture : système uniquement.
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'erinnerungen.select'),
  ('geschaeftsfuehrung', 'erinnerungen.select'),
  ('teamleiter',         'erinnerungen.select'),
  ('einsatzplaner',      'erinnerungen.select'),
  ('einsatzleiter',      'erinnerungen.select')
on conflict do nothing;

-- P3 — Kraftstoff (§2.3, cahier §15) : le gestionnaire kraftstoff traite
-- (rw via RPC) ; montants überwacht en LECTURE par GF/Teamleiter/Statistiker/
-- Admin ; le Mitarbeiter passe par les policies « propres lignes ».
insert into public.role_permissions (rolle, permission) values
  ('kraftstoff',         'kraftstoff.select'),
  ('administrator',      'kraftstoff.select'),
  ('geschaeftsfuehrung', 'kraftstoff.select'),
  ('teamleiter',         'kraftstoff.select'),
  ('statistiker',        'kraftstoff.select'),
  ('kraftstoff',         'kraftstoff.bearbeiten'),
  ('administrator',      'kraftstoff.bearbeiten')
on conflict do nothing;

-- P3 — Fuhrpark (§2.3, cahier §6/§7) : fuhrpark rw sur fahrzeuge* ; la
-- Verwaltung saisit les fahrzeug_kosten ; lecture Fuhrpark/Verwaltung/
-- direction/Statistiker/Kraftstoff. (La table fahrzeuge elle-même est
-- lisible par tout compte connecté : le MA choisit sa voiture à l'Anfrage.)
insert into public.role_permissions (rolle, permission) values
  ('fuhrpark',           'fuhrpark.select'),
  ('verwaltung',         'fuhrpark.select'),
  ('administrator',      'fuhrpark.select'),
  ('geschaeftsfuehrung', 'fuhrpark.select'),
  ('teamleiter',         'fuhrpark.select'),
  ('statistiker',        'fuhrpark.select'),
  ('kraftstoff',         'fuhrpark.select'),
  ('fuhrpark',           'fuhrpark.write'),
  ('administrator',      'fuhrpark.write'),
  ('fuhrpark',           'fuhrpark.kosten.write'),
  ('verwaltung',         'fuhrpark.kosten.write'),
  ('administrator',      'fuhrpark.kosten.write')
on conflict do nothing;

-- P3 — dateien : les rôles de traitement voient tout le registre ; chacun
-- voit par ailleurs ses propres uploads (policy). Le LN-Management reçoit
-- aussi les Tankbelege et gère ses fichiers (« Speicher », Wortlaut §P4).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'dateien.select'),
  ('geschaeftsfuehrung', 'dateien.select'),
  ('teamleiter',         'dateien.select'),
  ('kraftstoff',         'dateien.select'),
  ('fuhrpark',           'dateien.select'),
  ('verwaltung',         'dateien.select'),
  ('ln_manager',         'dateien.select')
on conflict do nothing;

-- P4 — LN & Rechnungen (§2.4, cahier §12/§13/§14) : le ln_manager traite
-- (rw via RPC) leistungsnachweise/rechnungen/zuordnungen ; lecture (ro) pour
-- GF/Chefin, Teamleiter, Statistiker (rentabilité) et Admin. Le Sakra passe
-- par les policies « propres lignes » (sakra_mitarbeiter_id). L'escalade des
-- rejets répétés vise le Teamleiter (décision actée) ; le rôle existe côté v2.
insert into public.role_permissions (rolle, permission) values
  ('ln_manager',         'ln.select'),
  ('administrator',      'ln.select'),
  ('geschaeftsfuehrung', 'ln.select'),
  ('teamleiter',         'ln.select'),
  ('statistiker',        'ln.select'),
  ('ln_manager',         'ln.bearbeiten'),
  ('administrator',      'ln.bearbeiten')
on conflict do nothing;

-- P5 — Registre documentaire (§2.5). Catalogue lisible par tous (formulaires) ;
-- documents non-médicaux : lecture Verwaltung/direction + MA propriétaire (policy),
-- médicaux : Verwaltung/GF/Admin avec accès fichier LOGGÉ (RPC) ; métadonnées
-- (ablauf_am) pour l'Einsatzleiter (suivi planbar + alertes J-30/J-7).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'dokumente.select'),
  ('administrator',      'dokumente.select'),
  ('geschaeftsfuehrung', 'dokumente.select'),
  ('verwaltung',         'dokumente.write'),
  ('administrator',      'dokumente.write'),
  ('verwaltung',         'dokumente.medizinisch.select'),
  ('administrator',      'dokumente.medizinisch.select'),
  ('geschaeftsfuehrung', 'dokumente.medizinisch.select'),
  ('einsatzleiter',      'dokumente.meta.select'),
  ('teamleiter',         'dokumente.meta.select'),
  ('verwaltung',         'dokumente.meta.select'),
  ('administrator',      'dokumente.meta.select'),
  ('geschaeftsfuehrung', 'dokumente.meta.select')
on conflict do nothing;

-- P5 — Schulungen (§2.5) : gérées par la Verwaltung, kosten remontent au Statistiker.
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'schulungen.select'),
  ('administrator',      'schulungen.select'),
  ('geschaeftsfuehrung', 'schulungen.select'),
  ('teamleiter',         'schulungen.select'),
  ('statistiker',        'schulungen.select'),
  ('verwaltung',         'schulungen.write'),
  ('administrator',      'schulungen.write')
on conflict do nothing;

-- P5 — kosten_positionen (§2.5, correction N2) : la Verwaltung saisit les
-- catégories standard ; le Statistiker consolide + catégories libres (flexible).
insert into public.role_permissions (rolle, permission) values
  ('statistiker',        'kosten.select'),
  ('verwaltung',         'kosten.select'),
  ('geschaeftsfuehrung', 'kosten.select'),
  ('teamleiter',         'kosten.select'),
  ('administrator',      'kosten.select'),
  ('verwaltung',         'kosten.write'),
  ('statistiker',        'kosten.write'),
  ('administrator',      'kosten.write')
on conflict do nothing;

-- P7 — Statistiker (§20/§64) : Zuordnung des Kosten qui remontent (accepter le
-- Vorschlag / refuser / manuell) réservée au Statistiker + Admin ; la vue de
-- rentabilité par chantier (stats_voll, §3.4) est lisible par Statistiker/Lohn/
-- GF/Teamleiter/Admin.
insert into public.role_permissions (rolle, permission) values
  ('statistiker',        'kosten.zuordnen'),
  ('administrator',      'kosten.zuordnen'),
  ('statistiker',        'rentabilitaet.select'),
  ('lohn',               'rentabilitaet.select'),
  ('geschaeftsfuehrung', 'rentabilitaet.select'),
  ('teamleiter',         'rentabilitaet.select'),
  ('administrator',      'rentabilitaet.select')
on conflict do nothing;

-- P5 — Notation (§2.6, §3.4) : note & Stellungnahmen visibles Einsatzleiter +
-- direction (Teamleiter/GF/Admin), JAMAIS le Mitarbeiter (DSGVO). Écriture
-- manuelle par la direction ; les triggers (definer) alimentent le reste.
insert into public.role_permissions (rolle, permission) values
  ('einsatzleiter',      'bewertung.select'),
  ('teamleiter',         'bewertung.select'),
  ('geschaeftsfuehrung', 'bewertung.select'),
  ('administrator',      'bewertung.select'),
  ('einsatzleiter',      'bewertung.write'),
  ('teamleiter',         'bewertung.write'),
  ('geschaeftsfuehrung', 'bewertung.write'),
  ('administrator',      'bewertung.write'),
  ('einsatzleiter',      'stellungnahmen.select'),
  ('teamleiter',         'stellungnahmen.select'),
  ('geschaeftsfuehrung', 'stellungnahmen.select'),
  ('administrator',      'stellungnahmen.select'),
  ('einsatzleiter',      'stellungnahmen.write'),
  ('teamleiter',         'stellungnahmen.write'),
  ('geschaeftsfuehrung', 'stellungnahmen.write'),
  ('administrator',      'stellungnahmen.write')
on conflict do nothing;

-- P5 — Todos (§2.7, décision 18.07) : überwachung (voir TOUTES les tâches) et
-- assignation par GF/Teamleiter/Admin ; chaque profil gère les siennes (policy).
insert into public.role_permissions (rolle, permission) values
  ('geschaeftsfuehrung', 'todos.uebersicht'),
  ('teamleiter',         'todos.uebersicht'),
  ('administrator',      'todos.uebersicht'),
  ('geschaeftsfuehrung', 'todos.zuweisen'),
  ('teamleiter',         'todos.zuweisen'),
  ('administrator',      'todos.zuweisen')
on conflict do nothing;

-- P5 — Sonstige Anträge (§7 : Tausch/Vorschuss). Vorschuss → Lohn ; Tausch →
-- Einsatzleiter ; le MA dépose/voir les siens (policy « propres lignes »).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'antraege.sonstige.select'),
  ('lohn',               'antraege.sonstige.select'),
  ('einsatzleiter',      'antraege.sonstige.select'),
  ('teamleiter',         'antraege.sonstige.select'),
  ('geschaeftsfuehrung', 'antraege.sonstige.select'),
  ('administrator',      'antraege.sonstige.select'),
  ('verwaltung',         'antraege.sonstige.write'),
  ('lohn',               'antraege.sonstige.write'),
  ('einsatzleiter',      'antraege.sonstige.write'),
  ('administrator',      'antraege.sonstige.write')
on conflict do nothing;

-- P5 — DSGVO : export Art. 15 (dossier complet) réservé Verwaltung/GF/Admin (§3.5).
insert into public.role_permissions (rolle, permission) values
  ('verwaltung',         'dsgvo.export'),
  ('geschaeftsfuehrung', 'dsgvo.export'),
  ('administrator',      'dsgvo.export')
on conflict do nothing;

-- P6 — Chat par Schicht (§2.8, §7-P6). Le fil est réservé à ses PARTICIPANTS
-- (l'équipe du Schicht). Exception documentée §3.3 : les fils de Schicht
-- ARCHIVÉS sont lisibles par les rôles de supervision — c'est le dossier
-- chantier (Baustellen-Postfach), qui résout la contradiction onglet Chat /
-- dossier complet. Aucune écriture par ce biais (les fils archivés sont en
-- lecture seule ; la RLS nachrichten_insert reste participants-only).
insert into public.role_permissions (rolle, permission) values
  ('administrator',      'chat.archiv.select'),
  ('geschaeftsfuehrung', 'chat.archiv.select'),
  ('teamleiter',         'chat.archiv.select'),
  ('einsatzplaner',      'chat.archiv.select'),
  ('einsatzleiter',      'chat.archiv.select'),
  ('statistiker',        'chat.archiv.select'),
  ('ln_manager',         'chat.archiv.select')
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 2) plan_spalten_rechte — droits d'écriture colonne par colonne (§3.2.3).
--    Standard : Einsatzplaner/-leiter (et direction) → tout, y compris le
--    matériel planifié (c'est l'Einsatzleiter qui planifie le matériel dans
--    la mosaïque — amendement 17.07.2026) ; Materialwirtschaft → statuts &
--    localisation du matériel SEULEMENT ; LN-Manager → ln/re ; Kraftstoff →
--    mit_auto + fahrzeug_id ; Fuhrpark → fahrzeug_id ; Mitarbeiter → famille
--    « status » de SA Zuweisung (bestätigen/ablehnen — la RLS le limite à ses
--    propres lignes), PAS la famille « bestaetigung_meta » (deadline_am,
--    quelle, whatsapp_validiert_von : réservée aux profils Dispo).
--    Les spalten ln/re s'appliqueront aux tables LN/RE (P4).
-- ---------------------------------------------------------------------------
insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben)
select r.rolle, s.spalte, true
from (values
  ('administrator'::public.rolle),
  ('geschaeftsfuehrung'::public.rolle),
  ('teamleiter'::public.rolle),
  ('einsatzplaner'::public.rolle),
  ('einsatzleiter'::public.rolle)
) as r (rolle)
cross join (values
  ('datum'), ('uhrzeit'), ('baustelle'), ('typ'), ('status'), ('kritisch'),
  ('notiz'), ('funktion'), ('mitarbeiter'), ('material'), ('material_status'),
  ('material_standort'), ('ln'), ('re'), ('mit_auto'), ('fahrzeug_id'),
  ('bestaetigung_meta')
) as s (spalte)
on conflict do nothing;

insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben) values
  ('materialwirtschaft', 'material_status',   true),
  ('materialwirtschaft', 'material_standort', true),
  ('ln_manager',         'ln',                true),
  ('ln_manager',         're',                true),
  ('kraftstoff',         'mit_auto',          true),
  ('kraftstoff',         'fahrzeug_id',       true),
  ('fuhrpark',           'fahrzeug_id',       true),
  ('mitarbeiter',        'status',            true)
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- 3) app_config — valeurs par défaut (PLAN-V2.md §2 intro).
--    Aligné sur les valeurs legacy (src/lib/lohn.js) pour zéro changement de
--    comportement : Pausenregel 5h→30/9h→45/10h→60, Zuschläge nuit 25 %
--    22:00–06:00, dimanche 50 %, férié 125 %, samedi 20 % (inactif),
--    consommation Auto 8 l/100 km, prix 2 €/l.
-- ---------------------------------------------------------------------------
insert into public.app_config (key, value) values
  -- Bestätigung des Schichten : deadline en heures, escalade des relances (§5).
  ('deadline_bestaetigung_h',        '24'),
  -- LN : escalade à partir de N rejets (§2.4) vers le rôle d'escalade.
  ('ln_eskalation_ablehnungen',      '2'),
  ('ln_eskalation_rolle',            '"teamleiter"'),
  -- Kraftstoff : consommations programmables (Auto/Bus) + prix (§2.3).
  ('kraftstoff_verbrauch_auto_l100', '8'),
  ('kraftstoff_verbrauch_bus_l100',  '12'),
  ('kraftstoff_preis_eur_l',         '2'),
  -- Tankbeleg : délai de rappel (rappels sans blocage, §5 / P3).
  ('tankbeleg_erinnerung_tage',      '14'),
  -- P2 — intervalle entre deux stufen de relance (erinnerungen_verarbeiten).
  ('erinnerung_stufen_intervall_h',  '12'),
  -- Pausenregel configurable (mêmes paliers que la v1).
  ('pausenregeln',                   '[{"ab_h":5,"pause_min":30},{"ab_h":9,"pause_min":45},{"ab_h":10,"pause_min":60}]'),
  -- Zuschläge (mêmes règles que ZUSCHLAG_DEF de la v1) — exploités en P7.
  ('zuschlaege',                     '[{"id":"z-nacht","name":"Nachtzuschlag","proz":25,"typ":"nacht","von":"22:00","bis":"06:00","tage":[],"aktiv":true},{"id":"z-so","name":"Sonntagszuschlag","proz":50,"typ":"tag","von":"","bis":"","tage":[6],"aktiv":true},{"id":"z-fei","name":"Feiertagszuschlag","proz":125,"typ":"feiertag","von":"","bis":"","tage":[],"aktiv":true},{"id":"z-sa","name":"Samstagszuschlag","proz":20,"typ":"tag","von":"","bis":"","tage":[5],"aktiv":false}]'),
  -- Règle Ausfall bezahlt (§2.7) : Zuschläge de nuit non comptés si non travaillés.
  ('ausfall_bezahlt_mit_zuschlaegen','false'),
  -- ArbZG : seuils de contrôle de charge (Ruhezeit 11 h — Radar v1).
  ('arbzg',                          '{"ruhezeit_h":11,"max_stunden_tag":10,"ziel_stunden_woche":40}'),
  -- Urlaub : déchéance du report au 31.03 (plan Kasten/v2).
  ('urlaub_uebertrag_verfall',       '"03-31"'),
  -- P5 — Notation (§2.6/§3.5) : Startwert de la note (somme pondérée bornée
  -- [0,100], transparente Art. 22) + delta appliqué à un Verursacher de Stellungnahme.
  ('zuverlaessigkeit_start',         '100'),
  ('bewertung_delta_stellungnahme',  '-5'),
  -- Feature flags v2 : bascule par domaine read_from tables|kv (§6) — tout
  -- reste sur le KV tant que la migration du domaine n'est pas coupée.
  ('read_from',                      '{"planung":"kv","kraftstoff":"kv","ln":"kv","lohn":"kv","material":"kv","verwaltung":"kv","chat":"kv"}')
on conflict do nothing;
