-- =============================================================================
-- INVERSE de 20261205100900_fuhrpark_glocke_lot2_d7.sql (M12, lot 2) — JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que read_from["fuhrpark:glocke_lot2_1205"] = "an" : éteindre la clé d'abord.
-- Sinon : rend fuhrpark_tuev60_ticken (20261204200100) et fuhrpark_fs60_ticken (20261204200110) À L'OCTET, droits réémis.
-- À jouer APRÈS l'inverse de 20261205100920 (qui rend fuhrpark_fs60_ticken au corps de 100900).
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'inverse 20261205100900 : la clé fuhrpark:glocke_lot2_1205 est AN — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;
-- le corps de 20261204200100, à l'octet
create or replace function public.fuhrpark_tuev60_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_roh     text;
  v_s       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
begin
  if not coalesce((select c.value ->> 'fuhrpark:tuev_60_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  if v_roh is null or btrim(v_roh) = '' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  begin
    v_s := v_roh::jsonb;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if jsonb_typeof(v_s) not in ('object', 'array') then return jsonb_build_object('lauf', 'nicht_gelesen'); end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._fz_tuev60_soll(v_s, p_jetzt) loop
    v_soll := v_soll + 1;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'fz_tuev', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_tuev60_ticken(timestamptz, boolean) is
  'M10 lot T4a (04.12.2026) : le palier 60 jours du TÜV posé par le serveur sous fuhrpark:tuev_60_server_1204 (AUS = rien lu, rien écrit). Idempotent, jamais une résurrection, plafond 500 par passage, dauer_ms. Job pg_cron fuhrpark-tuev-60, 06:19 Berlin.';
revoke execute on function public.fuhrpark_tuev60_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;

-- le corps de 20261204200110, à l'octet
create or replace function public.fuhrpark_fs60_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_t0      timestamptz := clock_timestamp();
  v_rf      jsonb;
  v_roh     text;
  v_vroh    text;
  v_fp      jsonb;
  v_v       jsonb;
  m         record;
  e         uuid;
  v_id      uuid;
  v_n       int;
  v_soll    int := 0;
  v_gesetzt int := 0;
  v_ohne    int := 0;
  v_kappe   int := 0;
  v_max     constant int := 500;
begin
  if not coalesce((select c.value ->> 'fuhrpark:fuehrerschein_60_server_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  v_rf := (select c.value from public.app_config c where c.key = 'read_from');
  if not coalesce(v_rf ->> 'fuhrpark:fz02_fristen_glocken' = 'an', false) then
    return jsonb_build_object('lauf', 'fz02_aus');
  end if;
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is null
     or not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'uhr_aus');
  end if;
  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  select s.value::text into v_vroh from public.app_state s where s.key = 'state:verwaltung';
  begin
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then null else v_vroh::jsonb end;
  exception when others then
    return jsonb_build_object('lauf', 'nicht_gelesen');
  end;
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  if v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array' then
    return jsonb_build_object('lauf', 'ohne_verwaltung');
  end if;

  perform set_config('josan.intern', 'on', true);
  for m in select * from public._fz_fs60_soll(v_fp, v_v, p_jetzt) loop
    v_soll := v_soll + 1;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
      if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
      v_id := null;
      insert into public.notifications as n
        (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, absender_id)
      values (e, m.o_an, 'fz_fuehrerschein', m.o_prio::public.notification_prioritaet, m.o_titel, m.o_text, m.o_ziel, m.o_quelle, null)
      on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
      returning n.id into v_id;
      if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
    end loop;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_fs60_ticken(timestamptz, boolean) is
  'M10 lot T4a (04.12.2026) : le palier 60 jours du permis posé par le serveur sous fuhrpark:fuehrerschein_60_server_1204 (et fz02). AUS = rien lu, rien écrit. Idempotent, plafond 500, dauer_ms. Job pg_cron fuhrpark-fs-60, 06:27 Berlin.';
revoke execute on function public.fuhrpark_fs60_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;
