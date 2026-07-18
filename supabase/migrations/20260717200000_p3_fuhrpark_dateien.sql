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
