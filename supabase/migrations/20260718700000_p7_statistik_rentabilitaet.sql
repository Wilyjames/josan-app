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
