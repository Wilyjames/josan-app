-- =============================================================================
-- INVERSE de 20261213200000_n3_lv_verbrauch_server.sql — Z1 lot N3, 13.12.2026
-- JAMAIS JOUÉ D'OFFICE. Éteindre d'abord la clé (read_from - 'business:lv_alarm_server_1213') : LvWaechter reprend
-- l'émission ET le retrait de la famille lv-verbrauch:* tout de suite (sous business:lv_verbrauch_alarm_1213).
-- Les cloches déjà posées restent (mêmes ids que celles du navigateur, qui les reprend) ; AUCUN DELETE de données.
-- =============================================================================
do $inv_garde$
begin
  if coalesce((select c.value ->> 'business:lv_alarm_server_1213' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213200000 refusé : business:lv_alarm_server_1213 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;

do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'n3-lv-verbrauch') then perform cron.unschedule('n3-lv-verbrauch'); end if;
  end if;
end $$;
drop function if exists public.n3_lv_verbrauch_ticken(timestamptz);
drop function if exists public._n3_lv_verbrauch_soll(jsonb, jsonb);
drop function if exists public._n3_lv_de1(float8);
drop function if exists public._n3_lv_zahl(jsonb);
