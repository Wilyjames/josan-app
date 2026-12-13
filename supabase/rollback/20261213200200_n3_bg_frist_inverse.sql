-- =============================================================================
-- INVERSE de 20261213200200_n3_bg_frist.sql — Z1 lot N3, 13.12.2026. JAMAIS JOUÉ D'OFFICE.
-- Éteindre d'abord la clé (read_from - 'business:bg_unfallanzeige_frist_1213'). Les cloches posées restent ; AUCUN DELETE.
-- =============================================================================
do $inv_garde$
begin
  if coalesce((select c.value ->> 'business:bg_unfallanzeige_frist_1213' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213200200 refusé : business:bg_unfallanzeige_frist_1213 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'n3-bg-frist') then perform cron.unschedule('n3-bg-frist'); end if;
  end if;
end $$;
drop function if exists public.n3_bg_frist_ticken(timestamptz);
