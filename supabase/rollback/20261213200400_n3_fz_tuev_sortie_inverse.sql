-- =============================================================================
-- INVERSE de 20261213200400_n3_fz_tuev_sortie.sql — Z1 lot N3, 13.12.2026. JAMAIS JOUÉ D'OFFICE.
-- Éteindre d'abord la clé. Les cloches déjà retirées restent retirées ; AUCUN DELETE.
-- =============================================================================
do $inv_garde$
begin
  if coalesce((select c.value ->> 'business:fz_tuev_sortie_1213' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213200400 refusé : business:fz_tuev_sortie_1213 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'n3-fz-tuev-sortie') then perform cron.unschedule('n3-fz-tuev-sortie'); end if;
  end if;
end $$;
drop function if exists public.n3_fz_tuev_aufraeumen(timestamptz);
