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
