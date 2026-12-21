-- =============================================================================
-- INVERSE de 20261130161200_fuhrpark_versicherung_und_leitung_erinnerung.sql — audit L6 v2, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision. Rend à fuhrpark_fristen_ticken son corps de
-- 20261130160100 (le permis seul) et retire les deux règles. Les cloches déjà posées restent ; aucun DELETE.
-- =============================================================================
create or replace function public.fuhrpark_fristen_ticken(p_jetzt timestamptz default now(), p_morgens boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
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
begin
  if p_morgens and extract(hour from (p_jetzt at time zone 'Europe/Berlin')) <> 6 then
    return jsonb_build_object('lauf', 'nicht_jetzt');
  end if;
  if to_regclass('public.waechter_uhr') is not null
     and not coalesce((select u.aktiv from public.waechter_uhr u where u.id = 1), false) then
    return jsonb_build_object('lauf', 'aus');
  end if;
  if not coalesce((select c.value ->> 'fuhrpark:fz02_fristen_glocken' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    return jsonb_build_object('lauf', 'fz02_aus');
  end if;

  select s.value::text into v_roh from public.app_state s where s.key = 'state:fuhrpark';
  select s.value::text into v_vroh from public.app_state s where s.key = 'state:verwaltung';
  begin
    v_fp := case when v_roh is null or btrim(v_roh) = '' then null else v_roh::jsonb end;
    v_v := case when v_vroh is null or btrim(v_vroh) = '' then null else v_vroh::jsonb end;
  exception when others then
    return jsonb_build_object('lauf', 'unlesbar');
  end;
  -- n°266 : jamais sur une source absente ou d'une autre forme (une liste nue n'a pas de permis)
  if v_fp is null or jsonb_typeof(v_fp) <> 'object' then return jsonb_build_object('lauf', 'ohne_fuhrpark'); end if;
  if v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array' then
    return jsonb_build_object('lauf', 'ohne_verwaltung');
  end if;

  perform set_config('josan.intern', 'on', true);   -- la garde des colonnes laisse passer le serveur lui-même
  for m in select * from public._fz_fs_soll(v_fp, v_v, p_jetzt) loop
    v_soll := v_soll + 1;
    v_n := 0;
    for e in select * from public.glocke_empfaenger(m.o_an) loop
      v_n := v_n + 1;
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
  return jsonb_build_object('lauf', 'gelaufen', 'fs_soll', v_soll, 'fs_gesetzt', v_gesetzt, 'fs_ohne_empfaenger', v_ohne);
end $$;
comment on function public.fuhrpark_fristen_ticken(timestamptz, boolean) is
  'Audit L6 (30.11.2026) : les cloches du permis (paliers 30, 7, abgelaufen) posées par le serveur sous fuhrpark:fz02_fristen_glocken, idempotent, jamais une résurrection. Job pg_cron fuhrpark-fristen, 06:09 Berlin.';
revoke execute on function public.fuhrpark_fristen_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;
drop function if exists public._fz_vers_soll(jsonb, timestamptz);
drop function if exists public._fz_leitung_soll(jsonb, timestamptz);
