-- =============================================================================
-- INVERSE de 20261222188100_planspiel_prognose_datiert_1223 : le job, les fonctions et le droit de lecture partent.
-- LA TABLE ET SES LIGNES RESTENT, avec la garde « jamais modifiée, jamais effacée » : une prévision déjà gardée est une preuve,
-- et reposer la migration la rend de nouveau lisible. Idempotent.
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'planspiel-prognose-datiert';
  end if;
end $$;
drop function if exists public.planspiel_prognose_datiert_lesen(int);
drop function if exists public.planspiel_prognose_festhalten();
do $$
begin
  if to_regclass('public.planspiel_prognose_datiert') is not null then
    drop policy if exists planspiel_prognose_datiert_lesen on public.planspiel_prognose_datiert;
    revoke all on table public.planspiel_prognose_datiert from public, anon, authenticated, service_role;
  end if;
end $$;
drop function if exists public.planspiel_prognose_datiert_darf();
drop function if exists public.planspiel_prognose_datiert_an();
