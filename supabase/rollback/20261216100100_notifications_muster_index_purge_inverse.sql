-- =============================================================================
-- INVERSE de 20261216100100_notifications_muster_index_purge.sql : retire la tâche planifiée, les deux fonctions et
-- l'index. Aucune donnée touchée (les lignes déjà effacées par une purge allumée ne reviennent pas).
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    perform cron.unschedule(j.jobname) from cron.job j where j.jobname = 'notifications-gelesen-purge';
  end if;
end $$;
drop function if exists public.notifications_gelesen_purgen(boolean, int, int);
drop function if exists public.notifications_purge_gelesen_an();
drop index if exists public.notifications_quelle_muster_idx;
