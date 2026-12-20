-- =============================================================================
-- 20261205100920 · AUDIT GLOCKE (M12, lot 2, 05.12.2026) — D10 : Führerschein 60 sans state:verwaltung.maDokumente.
-- =============================================================================
-- CONSTAT : fuhrpark_fs60_ticken rendait « ohne_verwaltung » et ne sonnait rien si state:verwaltung manque ou n'a pas de
--  maDokumente ; l'ancienne fiche (state:fuhrpark.fuehrerscheine) n'était pas lue. Le navigateur (fuehrerscheineSicht,
--  lib/befaehigungen.js) lit alors l'ancienne fiche seule ; _fz_fs_karte (20261130160000) fait déjà ce repli.
-- CE QUE POSE CETTE MIGRATION : fuhrpark_fs60_ticken reprise À L'OCTET du corps de 20261205100900 (D7) ; s'AJOUTE le
--  bloc D10, avant le refus « ohne_verwaltung » : sous read_from["fuhrpark:glocke_lot2_1205"] = "an", v_v devient
--  {"maDokumente": []} → la carte lit l'ancienne fiche seule. Une lecture illisible reste « nicht_gelesen » (n°266).
-- CLÉ AUS : « ohne_verwaltung » comme hier (banc M10 t45 ④ inchangé).
-- CE QU'ELLE NE FAIT PAS : aucun DELETE ; aucun droit nouveau ; aucune donnée de paie ; aucun objet de 100700/100800.
-- ORDRE : APRÈS 20261205100900 (elle en reprend le corps).
-- CORPS DE BASE ATTENDU (md5(prosrc)) : fuhrpark_fs60_ticken bbfc8f1d00283f4df7abf2b191f55f81 (= corps posé par 20261205100900).
-- CORPS POSÉ : fuhrpark_fs60_ticken a741984549e4569affad09bfbb4bf3bb.
-- INVERSE : supabase/rollback/20261205100920_fuhrpark_glocke_lot2_d10_inverse.sql (refuse 55000 sous la clé AN ;
--  rend le corps de 20261205100900).
-- Banc : src/__tests__/m12-audit-glocke-1205/lot2-d7-d8-d10-pglite.test.js
-- =============================================================================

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
  v_l2      boolean;   -- M12 lot 2 · D7 : la clé fuhrpark:glocke_lot2_1205, lue au premier ma: sans compte seulement
  v_umg     int := 0;
  v_wer     text;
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
  -- M12 lot 2 · D10 (20261205100920, clé fuhrpark:glocke_lot2_1205) : sans maDokumente lisible en tableau, l'ancienne fiche
  --  (state:fuhrpark.fuehrerscheine) est lue SEULE, comme fuehrerscheineSicht au navigateur (V absent → doks = []).
  --  Une lecture TOMBÉE (illisible) reste « nicht_gelesen » plus haut (n°266).
  if (v_v is null or jsonb_typeof(v_v) <> 'object' or coalesce(jsonb_typeof(v_v -> 'maDokumente'), '') <> 'array')
     and coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    v_v := jsonb_build_object('maDokumente', '[]'::jsonb);
  end if;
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
    -- M12 lot 2 · D7 (20261205100900, clé fuhrpark:glocke_lot2_1205) : « ma:<ref> » sans compte → dispo:verwaltung, comme glocke_senden (W2 27.10.2026)
    if v_n = 0 and m.o_an like 'ma:%' and m.o_an <> 'ma:*' then
      v_l2 := coalesce(v_l2, coalesce((select c.value ->> 'fuhrpark:glocke_lot2_1205' = 'an' from public.app_config c where c.key = 'read_from'), false));
      if v_l2 then
        v_wer := null;
        select ma.name into v_wer from public.mitarbeiter ma
         where ma.id = public.ma_von_source(substr(m.o_an, 4)) and ma.deleted_at is null;
        for e in select * from public.glocke_empfaenger('dispo:verwaltung') loop
          v_n := v_n + 1;
          if v_gesetzt >= v_max then v_kappe := v_kappe + 1; continue; end if;
          v_id := null;
          insert into public.notifications as n
            (empfaenger_id, an, typ, prioritaet, titel, text, ziel, daten, quelle_id, absender_id)
          values (e, 'dispo:verwaltung', 'fz_fuehrerschein', m.o_prio::public.notification_prioritaet, m.o_titel,
                  left(coalesce(nullif(v_wer, ''), substr(m.o_an, 4)) || ' · ohne App-Konto — ' || coalesce(m.o_text, m.o_titel), 2000),
                  jsonb_build_object('view', 'dokumente'), jsonb_build_object('umgeleitet_von', m.o_an, 'ohne_konto', true), m.o_quelle, null)
          on conflict (empfaenger_id, quelle_id) where quelle_id is not null do nothing
          returning n.id into v_id;
          if v_id is not null then v_gesetzt := v_gesetzt + 1; end if;
        end loop;
        if v_n > 0 then v_umg := v_umg + 1; end if;
      end if;
    end if;
    if v_n = 0 then v_ohne := v_ohne + 1; end if;
  end loop;
  perform set_config('josan.intern', '', true);
  if v_umg > 0 then   -- M12 lot 2 · D7 : le compte des cloches déviées (jamais sous la clé AUS : v_umg reste 0)
    return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
      'gekappt', v_kappe, 'umgeleitet', v_umg, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
  end if;
  return jsonb_build_object('lauf', 'gelaufen', 'soll', v_soll, 'gesetzt', v_gesetzt, 'ohne_empfaenger', v_ohne,
    'gekappt', v_kappe, 'dauer_ms', round(extract(epoch from clock_timestamp() - v_t0) * 1000, 1));
end $$;
comment on function public.fuhrpark_fs60_ticken(timestamptz, boolean) is
  'M10 lot T4a (04.12.2026) : le palier 60 jours du permis posé par le serveur sous fuhrpark:fuehrerschein_60_server_1204 (et fz02). AUS = rien lu, rien écrit. Idempotent, plafond 500, dauer_ms. Job pg_cron fuhrpark-fs-60, 06:27 Berlin.';
revoke execute on function public.fuhrpark_fs60_ticken(timestamptz, boolean) from public, anon, authenticated, service_role;
