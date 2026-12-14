-- =============================================================================
-- INVERSE de 20261214180100_autopilot_verwaltung_nk_fristen.sql : retire le job pg_cron puis la fonction neuve (aucune
-- fonction existante n'a été remplacée). Les cloches « auto_verw_nk » et les traces déjà écrites restent (rien n'est effacé).
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron')
     and exists (select 1 from cron.job where jobname = 'auto-verw-nk-fristen') then
    perform cron.unschedule('auto-verw-nk-fristen');
  end if;
end $$;
drop function if exists public.verw_nk_fristen_ticken(timestamptz);
