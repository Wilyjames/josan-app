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
