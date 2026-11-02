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
