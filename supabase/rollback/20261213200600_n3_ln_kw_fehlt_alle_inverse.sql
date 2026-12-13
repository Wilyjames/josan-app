-- =============================================================================
-- INVERSE de 20261213200600_n3_ln_kw_fehlt_alle.sql — Z1 lot N3, 13.12.2026. JAMAIS JOUÉ D'OFFICE.
-- Retire le job et les trois fonctions. N'efface AUCUNE cloche et n'en rouvre aucune (les « ln-kw-fehlt-alle:* » déjà
-- posées restent telles quelles, lisibles et retirables à la main). Refusé tant que la clé est AN.
-- =============================================================================
do $inv_garde$
begin
  if coalesce((select c.value ->> 'business:ln_kw_fehlt_alle_modi_1213' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213200600 refusé : business:ln_kw_fehlt_alle_modi_1213 est an — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'n3-ln-kw-fehlt-alle') then perform cron.unschedule('n3-ln-kw-fehlt-alle'); end if;
  end if;
end $$;
drop function if exists public.n3_ln_kw_fehlt_alle_ticken();
drop function if exists public.n3_ln_kw_fehlt_alle_pruefen(date);
drop function if exists public.n3_ln_kw_fehlt_alle_kaesten(date, jsonb, jsonb, jsonb);
