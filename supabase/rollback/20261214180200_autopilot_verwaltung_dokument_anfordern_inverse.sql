-- =============================================================================
-- INVERSE de 20261214180200_autopilot_verwaltung_dokument_anfordern.sql : retire le job pg_cron puis la fonction neuve
-- (aucune fonction existante remplacée). Les demandes « auto-dok-* », leurs cloches et traces restent (rien n'est effacé).
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'auto-verw-dok-anfordern') then
    perform cron.unschedule('auto-verw-dok-anfordern');
  end if;
end $$;
drop function if exists public.verw_dokument_anfordern_ticken(timestamptz);
