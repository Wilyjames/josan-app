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
