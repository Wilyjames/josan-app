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
