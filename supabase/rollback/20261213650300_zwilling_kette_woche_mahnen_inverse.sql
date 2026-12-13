-- =============================================================================
-- INVERSE de 20261213650300_zwilling_kette_woche_mahnen.sql — n'efface rien.
-- Retire le job pg_cron « zwilling-kette-woche-mahnen » ; la fonction reste, sans droit pour personne d'autre que son
-- propriétaire (elle l'était déjà). Les cloches posées et zwilling_kette_woche restent telles quelles ; aucun DELETE.
-- =============================================================================
do $job$
begin
  if to_regclass('cron.job') is not null and exists (select 1 from cron.job where jobname = 'zwilling-kette-woche-mahnen') then
    perform cron.unschedule('zwilling-kette-woche-mahnen');
  end if;
end
$job$;
revoke all on function public.zwilling_kette_woche_mahnen(timestamptz) from public, anon, authenticated, service_role;
