-- =============================================================================
-- TEST 1 (13.08) — CETTE MIGRATION FAISAIT ÉCHOUER `npm run test:db`.
--
-- `supabase_realtime` est une publication PROVISIONNÉE PAR SUPABASE : elle
-- n existe pas dans un Postgres nu. Le harnais d invariants (scripts/db-test.mjs)
-- monte un PGlite en mémoire, applique les 43 migrations — et s arrêtait ici
-- avec « publication \"supabase_realtime\" does not exist ». Conséquence
-- mesurée : les douze groupes d assertions A→L (RLS, notifications, heures
-- agrégées, event_log) n étaient JAMAIS exécutés. Une suite entière dans le noir.
--
-- Les ajouts ci-dessous se gardaient déjà de `duplicate_object` ; l intention
-- d idempotence était là, elle n avait pas prévu une base sans Supabase autour.
-- Sur un vrai projet Supabase, ce bloc ne fait RIEN (la publication existe).
-- =============================================================================
do $$ begin
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

-- =============================================================================
-- 20260724130000_p9d_fuhrpark_dokumente.sql — P9d : documents Fuhrpark (24.07)
-- =============================================================================
-- Wortlaut 23.07 : Führerschein-Datenbank, Übergabe-/Rückgabe-Protokoll signé
-- sur le téléphone (clause « Schäden und Strafen übernehme ICH »), QR
-- self-service, Fahrzeugpostfach (tous les documents par voiture), demandes de
-- véhicule des Mitarbeiter. Ces données vivaient uniquement dans le KV
-- (state:fuhrpark) : aucune garantie serveur alors que le protocole signé est
-- une pièce à valeur JURIDIQUE (dommages, amendes) et que le permis
-- conditionne la remise du véhicule.
--
--   1. fuehrerscheine   — un par Mitarbeiter (validité, classe, contrôle,
--                         voiture privée pour l'assistant de planification).
--   2. fahrzeug_protokolle — Übernahme/Rückgabe. IMMUABLES : un protocole
--                         signé ne se réécrit pas (correction = nouveau
--                         protocole), comme les ma_konto_bewegungen.
--   3. fahrzeug_dokumente — Fahrzeugpostfach (Schein, Versicherung, TÜV, ADAC…).
--   4. fahrzeug_anfragen  — « le MA peut faire une Anfrage » (Wortlaut).
-- RLS : Fuhrpark/direction gèrent ; le MA voit SON permis, SES protocoles et
-- SES demandes, et lit les documents du véhicule qui lui est attribué.
-- =============================================================================

do $$ begin
create type public.protokoll_art as enum ('uebernahme', 'rueckgabe');
exception when duplicate_object then null; end $$;

do $$ begin
create type public.fz_anfrage_status as enum ('offen', 'erledigt');
exception when duplicate_object then null; end $$;

-- ---------------------------------------------------------------------------
-- 1) Führerscheine — un par Mitarbeiter.
-- ---------------------------------------------------------------------------
create table if not exists public.fuehrerscheine (
  mitarbeiter_id uuid primary key references public.mitarbeiter (id) on delete cascade,
  nummer         text,
  klasse         text not null default 'B',
  gueltig_bis    date,
  geprueft_am    date,
  geprueft_von   text,
  privat_auto    boolean not null default false,   -- planification par Umkreis
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
comment on table public.fuehrerscheine is
  'Führerschein-DB (Wortlaut 23.07) : la validité conditionne la remise d''un véhicule (protokoll_schutz).';

-- ---------------------------------------------------------------------------
-- 2) Protokolle — signés sur le téléphone, IMMUABLES.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeug_protokolle (
  id                  uuid primary key default gen_random_uuid(),
  fahrzeug_id         uuid not null references public.fahrzeuge (id) on delete cascade,
  mitarbeiter_id      uuid references public.mitarbeiter (id),
  ma_name             text not null,
  art                 public.protokoll_art not null,
  km                  integer not null,
  tank                text,
  zustand             text,
  maengel             text,
  bedingungen         text,
  bedingungen_ok      boolean not null default false,
  schaeden_uebernahme boolean not null default false,  -- « Schäden und Strafen übernehme ICH »
  ort                 text not null default 'Betrieb',
  selbst_abholung     boolean not null default false,  -- QR sans le Manager
  unterschrift_id     text,                            -- signature (Storage/KV)
  wer                 text,
  source_key          text unique,                     -- idempotence backfill (id KV)
  created_at          timestamptz not null default now(),
  created_by          uuid references public.profiles (id)
);
create index if not exists fahrzeug_protokolle_fz_idx on public.fahrzeug_protokolle (fahrzeug_id, created_at desc);
create index if not exists fahrzeug_protokolle_ma_idx on public.fahrzeug_protokolle (mitarbeiter_id);
comment on table public.fahrzeug_protokolle is
  'Übergabe/Rückgabe signés (Wortlaut 23.07). IMMUABLES : correction = nouveau protocole (valeur juridique).';

create or replace function public.protokoll_unveraenderlich()
returns trigger
language plpgsql
as $$
begin
  raise exception 'Unterschriebene Protokolle sind unveränderlich — Korrektur = neues Protokoll'
    using errcode = '42501';
end $$;

drop trigger if exists trg_00_unveraenderlich on public.fahrzeug_protokolle;
create trigger trg_00_unveraenderlich before update or delete on public.fahrzeug_protokolle
  for each row execute function public.protokoll_unveraenderlich();

-- ---------------------------------------------------------------------------
-- 3) Fahrzeugpostfach.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeug_dokumente (
  id          uuid primary key default gen_random_uuid(),
  fahrzeug_id uuid not null references public.fahrzeuge (id) on delete cascade,
  art         text not null default 'sonstiges',  -- schein/versicherung/tuev/adac/protokoll/…
  titel       text not null,
  datei_id    text not null,                      -- référence fichier (KV/Storage)
  datei_name  text,
  wer         text,
  source_key  text unique,
  created_at  timestamptz not null default now(),
  created_by  uuid references public.profiles (id)
);
create index if not exists fahrzeug_dokumente_fz_idx on public.fahrzeug_dokumente (fahrzeug_id, created_at desc);

-- ---------------------------------------------------------------------------
-- 4) Fahrzeug-Anfragen des Mitarbeiters.
-- ---------------------------------------------------------------------------
create table if not exists public.fahrzeug_anfragen (
  id             uuid primary key default gen_random_uuid(),
  mitarbeiter_id uuid references public.mitarbeiter (id),
  ma_name        text not null,
  grund          text not null,
  status         public.fz_anfrage_status not null default 'offen',
  antwort        text,
  erledigt_am    timestamptz,
  source_key     text unique,
  created_at     timestamptz not null default now(),
  created_by     uuid references public.profiles (id)
);
create index if not exists fahrzeug_anfragen_status_idx on public.fahrzeug_anfragen (status, created_at desc);

-- ---------------------------------------------------------------------------
-- 5) Triggers techniques + audit (traçabilité §11).
-- ---------------------------------------------------------------------------
drop trigger if exists trg_90_updated_at on public.fuehrerscheine;
create trigger trg_90_updated_at before update on public.fuehrerscheine
  for each row execute function public.setze_updated_at();

drop trigger if exists trg_99_audit on public.fuehrerscheine;
create trigger trg_99_audit after insert or update or delete on public.fuehrerscheine
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_protokolle;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_protokolle
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_dokumente;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_dokumente
  for each row execute function public.audit_zeile();
drop trigger if exists trg_99_audit on public.fahrzeug_anfragen;
create trigger trg_99_audit after insert or update or delete on public.fahrzeug_anfragen
  for each row execute function public.audit_zeile();

drop trigger if exists trg_04_created_by on public.fahrzeug_protokolle;
create trigger trg_04_created_by before insert on public.fahrzeug_protokolle
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.fahrzeug_dokumente;
create trigger trg_04_created_by before insert on public.fahrzeug_dokumente
  for each row execute function public.erzwinge_created_by();
drop trigger if exists trg_04_created_by on public.fahrzeug_anfragen;
create trigger trg_04_created_by before insert on public.fahrzeug_anfragen
  for each row execute function public.erzwinge_created_by();

-- ---------------------------------------------------------------------------
-- 6) RLS — deny by default.
-- ---------------------------------------------------------------------------
alter table public.fuehrerscheine       enable row level security;
alter table public.fahrzeug_protokolle  enable row level security;
alter table public.fahrzeug_dokumente   enable row level security;
alter table public.fahrzeug_anfragen    enable row level security;

-- Führerschein : le Fuhrpark & la direction gèrent ; le MA voit LE SIEN
-- (il doit savoir pourquoi une Übernahme est bloquée).
drop policy if exists fuehrerscheine_select on public.fuehrerscheine;
create policy fuehrerscheine_select on public.fuehrerscheine
  for select to authenticated
  using (
    (select public.authorize('fuhrpark.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists fuehrerscheine_schreiben on public.fuehrerscheine;
create policy fuehrerscheine_schreiben on public.fuehrerscheine
  for all to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

-- Protokolle : lecture Fuhrpark/direction + les SIENS. INSERT : le Fuhrpark,
-- ou le MA pour lui-même (self-service QR, Wortlaut « quand le manager n'est
-- pas là »). Aucune policy UPDATE/DELETE — immuables.
drop policy if exists fahrzeug_protokolle_select on public.fahrzeug_protokolle;
create policy fahrzeug_protokolle_select on public.fahrzeug_protokolle
  for select to authenticated
  using (
    (select public.authorize('fuhrpark.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists fahrzeug_protokolle_insert on public.fahrzeug_protokolle;
create policy fahrzeug_protokolle_insert on public.fahrzeug_protokolle
  for insert to authenticated
  with check (
    (select public.authorize('fuhrpark.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );

-- Fahrzeugpostfach : lecture Fuhrpark/direction + le MA du véhicule qui lui
-- est actuellement attribué (il doit pouvoir sortir la carte verte/ADAC).
drop policy if exists fahrzeug_dokumente_select on public.fahrzeug_dokumente;
create policy fahrzeug_dokumente_select on public.fahrzeug_dokumente
  for select to authenticated
  using (
    (select public.authorize('fuhrpark.select'))
    or exists (
      select 1 from public.fahrzeuge f
      where f.id = fahrzeug_id
        and f.aktueller_mitarbeiter_id = (select public.eigene_mitarbeiter_id())
    )
  );
drop policy if exists fahrzeug_dokumente_schreiben on public.fahrzeug_dokumente;
create policy fahrzeug_dokumente_schreiben on public.fahrzeug_dokumente
  for all to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

-- Anfragen : le MA crée et voit les siennes ; le Fuhrpark traite.
drop policy if exists fahrzeug_anfragen_select on public.fahrzeug_anfragen;
create policy fahrzeug_anfragen_select on public.fahrzeug_anfragen
  for select to authenticated
  using (
    (select public.authorize('fuhrpark.select'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists fahrzeug_anfragen_insert on public.fahrzeug_anfragen;
create policy fahrzeug_anfragen_insert on public.fahrzeug_anfragen
  for insert to authenticated
  with check (
    (select public.authorize('fuhrpark.write'))
    or mitarbeiter_id = (select public.eigene_mitarbeiter_id())
  );
drop policy if exists fahrzeug_anfragen_update on public.fahrzeug_anfragen;
create policy fahrzeug_anfragen_update on public.fahrzeug_anfragen
  for update to authenticated
  using ((select public.authorize('fuhrpark.write')))
  with check ((select public.authorize('fuhrpark.write')));

-- ---------------------------------------------------------------------------
-- 7) GRANTs (la RLS fait autorité).
-- ---------------------------------------------------------------------------
grant select, insert, update, delete on public.fuehrerscheine, public.fahrzeug_dokumente,
  public.fahrzeug_anfragen to authenticated;
grant select, insert on public.fahrzeug_protokolle to authenticated;
grant all on public.fuehrerscheine, public.fahrzeug_protokolle,
             public.fahrzeug_dokumente, public.fahrzeug_anfragen to service_role;

-- Temps réel (publication P9b) : le Manager voit arriver un protocole QR.
do $$ begin
  alter publication supabase_realtime add table public.fahrzeug_protokolle;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.fahrzeug_anfragen;
exception when duplicate_object then null; end $$;
