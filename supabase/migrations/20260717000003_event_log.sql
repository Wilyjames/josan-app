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
