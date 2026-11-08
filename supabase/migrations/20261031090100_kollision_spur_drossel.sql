-- =============================================================================
-- KOLLISIONS-SPUR · ID-FALTUNG UND DROSSEL (29.10.2026, K3-KOLLISION-SPUR ;
-- Koordinator #36 6494162564, Plan 6494172155) — auf 20261031090000
-- =============================================================================
-- ① ID-FALTUNG (kollision_schluessel_falten, create or replace) : zu den
--    Familien und den Mustern uuid / Adresse / ≥ 6 Ziffern kommen :
--    · ab dem dritten Segment (a:b:<hier>…) wird JEDES Segment zu <id>, nur
--      Platzhalter <…> bleiben (Kennungen, Wochen, auch Namen : ln:sakra:<x>,
--      plan:week:<x>, unterkunft:ist:<x> — Befund PRÜFER-4 #36 6494928967) ;
--    · jede Ziffernfolge ab 2 Stellen wird zu <n> (app:ma_17 → app:ma_<n>) ;
--    · ein einzelnes Ziffernzeichen im Namen bleibt (state:conf2, state:notifv2).
-- ② DROSSEL OHNE IDENTITÄT (kollision_zaehlen, create or replace) :
--    (a) höchstens 500 verschiedene gefaltete Schlüssel je Tag : neue darüber
--        hinaus werden nicht angelegt, bestehende zählen weiter ;
--    (b) n je Zeile höchstens 1 000 000 ;
--    (c) höchstens 600 Aufrufe je Minute insgesamt, gezählt in
--        kv_kollision_drossel (minute, n) — keine uid, kein Schlüssel ; darüber
--        antwortet die RPC spur = 'gedrosselt' und schreibt nichts in den
--        Zähler. Minuten älter als ein Tag werden beim ersten Aufruf einer
--        Minute geleert.
--    Schalter AUS : die RPC antwortet wie bisher, ohne irgendetwas zu schreiben
--    (auch nicht in die Minutentabelle).
-- Rechte : unverändert (RPC authenticated + service_role ; Tabellen ohne
-- Zugriff für Clients, service_role liest). role_permissions nicht berührt.
--
-- ROLLBACK :
--   20261031090000 erneut spielen (create or replace der beiden Funktionen) ;
--   delete from public.tabellen_klassen where tabelle = 'kv_kollision_drossel';
--   drop table if exists public.kv_kollision_drossel;
-- =============================================================================
create table if not exists public.kv_kollision_drossel (
  minute timestamptz primary key,
  n      integer not null default 0 check (n >= 0)
);
alter table public.kv_kollision_drossel enable row level security;
revoke all on table public.kv_kollision_drossel from public, anon, authenticated, service_role;
grant select on table public.kv_kollision_drossel to service_role;

insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key) values
  ('kv_kollision_drossel', 'system', 'Drossel technique du compteur de collisions : appels par minute, sans identite.', null)
on conflict (tabelle) do update
  set klasse = excluded.klasse, begruendung = excluded.begruendung,
      quelle_key = excluded.quelle_key, geaendert_am = now();

create or replace function public.kollision_schluessel_falten(p_key text)
returns text
language plpgsql
immutable
set search_path = public, pg_temp
as $$
declare
  v_demo boolean;
  k text;
  t text[];
  i int;
begin
  if p_key is null or char_length(p_key) = 0 or char_length(p_key) > 200 then
    return null;
  end if;
  v_demo := p_key like 'demo:%';
  k := regexp_replace(p_key, '^demo:', '');
  k := case
    when k like 'plan:praesenz:%' then 'plan:praesenz:<Woche>'
    when k like 'chat:konv:%' then 'chat:konv:<id>'
    when k like 'file:%' then 'file:<id>'
    when k like 'foto:%' then 'foto:<id>'
    when k like 'geo:%' then 'geo:<id>'
    when k like 'geoadr:%' then 'geoadr:<id>'
    when k like 'route:%' then 'route:<id>'
    when k ~ '^state:eventlog_(live|archiv)_' then 'state:eventlog_<Tranche>'
    else k
  end;
  k := regexp_replace(k, '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}', '<id>', 'g');
  k := regexp_replace(k, '[^:]+@[^:]+', '<mail>', 'g');
  k := regexp_replace(k, '[0-9]{6,}', '<n>', 'g');
  -- ab dem dritten Segment : jedes Segment ist eine Kennung (Erlaubnisliste : nur Platzhalter <…> bleiben).
  -- Ein Name oder Wort dort (ln:sakra:<x>, plan:week:<x>, unterkunft:ist:<x>) kommt nie in den Zähler.
  t := string_to_array(k, ':');
  for i in 3 .. coalesce(array_length(t, 1), 0) loop
    if t[i] !~ '^<[A-Za-z]+>$' then t[i] := '<id>'; end if;
  end loop;
  k := array_to_string(t, ':');
  -- Ziffernfolgen ab 2 Stellen, überall
  k := regexp_replace(k, '[0-9]{2,}', '<n>', 'g');
  k := (case when v_demo then 'demo:' else '' end) || k;
  if char_length(k) > 120 or k !~ '^[A-Za-z0-9_:.<>-]+$' then
    return null;
  end if;
  return k;
end;
$$;
revoke all on function public.kollision_schluessel_falten(text) from public, anon, authenticated, service_role;

create or replace function public.kollision_zaehlen(p_keys text[])
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_n     int := 0;
  v_tag   date := (now() at time zone 'Europe/Berlin')::date;
  v_min   timestamptz := date_trunc('minute', now());
  v_takt  int;
  v_frei  int;
begin
  if auth.uid() is null then
    raise exception 'kollision_zaehlen: nicht angemeldet' using errcode = '42501';
  end if;
  if coalesce((select value #>> '{}' from public.app_config where key = 'kollision_spur'), 'aus') <> 'an' then
    return jsonb_build_object('ok', true, 'spur', 'aus', 'gezaehlt', 0);
  end if;
  if coalesce(cardinality(p_keys), 0) > 20 then
    raise exception 'kollision_zaehlen: höchstens 20 Schlüssel je Aufruf' using errcode = '22023';
  end if;
  -- (c) Aufrufe je Minute, ohne Identität
  insert into public.kv_kollision_drossel as d (minute, n) values (v_min, 1)
  on conflict (minute) do update set n = d.n + 1
  returning d.n into v_takt;
  if v_takt = 1 then
    delete from public.kv_kollision_drossel where minute < now() - interval '1 day';
  end if;
  if v_takt > 600 then
    return jsonb_build_object('ok', true, 'spur', 'gedrosselt', 'gezaehlt', 0);
  end if;
  -- (a) Platz für neue Schlüssel heute
  v_frei := greatest(500 - (select count(*) from public.kv_kollision_zaehler where tag = v_tag), 0);
  with f as (
    select public.kollision_schluessel_falten(k) s from unnest(coalesce(p_keys, '{}'::text[])) k
  ), g as (
    select s, count(*) c,
           exists (select 1 from public.kv_kollision_zaehler z where z.schluessel_gefaltet = f.s and z.tag = v_tag) da
      from f where s is not null group by s
  ), zugelassen as (
    select s, c from g where da
    union all
    select s, c from (select s, c from g where not da order by s limit v_frei) neu
  ), ins as (
    insert into public.kv_kollision_zaehler (schluessel_gefaltet, tag, n)
    select s, v_tag, least(c, 1000000) from zugelassen
    on conflict (schluessel_gefaltet, tag) do update
      set n = least(public.kv_kollision_zaehler.n + excluded.n, 1000000)   -- (b)
    returning 1
  )
  select coalesce(sum(c), 0)::int into v_n from zugelassen;
  return jsonb_build_object('ok', true, 'spur', 'an', 'gezaehlt', v_n);
end;
$$;
revoke all on function public.kollision_zaehlen(text[]) from public, anon, authenticated;
grant execute on function public.kollision_zaehlen(text[]) to authenticated, service_role;
