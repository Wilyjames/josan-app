-- =============================================================================
-- M9 L5-v2 (30.11.2026) · H1 / C21 — LE JOB pg_cron « au-fehlt-server » (le tick de 20261130170000).
-- =============================================================================
-- CONSTAT : 20261130170000 a posé public.au_fehlt_server_ticken(p_jetzt, p_morgens) sans job (« AUCUN cron joué
--  ici […] La coordination le pose, après l'allumage ») : sans job, le serveur ne sonne jamais et les relances
--  « AU fehlt » restent au seul navigateur du bureau (AbwesenheitWaechter.jsx).
--
-- CE QUE POSE CETTE MIGRATION : le job annoncé dans l'en-tête de 20261130170000, mot pour mot —
--   cron « au-fehlt-server », '7 4,5 * * *' (04:07 et 05:07 UTC), commande
--   select public.au_fehlt_server_ticken(now(), true)
--  · p_morgens = true : la fonction ne tourne qu'à 06:xx heure de Berlin — UNE des deux exécutions, été comme
--    hiver (hiver : 05:07Z = 06:07 ; été : 04:07Z = 06:07) ; l'autre rend { lauf: "nicht_jetzt" } sans rien lire ;
--  · LE JOB NE FAIT RIEN tant que read_from["abwesenheit:au_fehlt_server_1130"] <> "an" : la fonction lit cette clé
--    EN PREMIER (20261130170000, l.169-173) et rend { lauf: "aus" } sans rien lire ni écrire d'autre. La garde est
--    donc déjà dans la fonction ; la commande n'en porte pas une seconde, et la fonction n'est pas touchée ;
--  · inerte aussi si waechter_uhr.aktiv = false (20261120233000), comme dans la fonction.
--  Les cloches passent par la porte EXISTANTE public.notification_upsert (dans la fonction de 170000, jamais
--  modifiée ici).
-- IDEMPOTENT : s'il existe, le job « au-fehlt-server » (et lui seul) est retiré par cron.unschedule, puis replanifié.
--  Sans pg_cron (PGlite, staging sans l'extension) : NOTICE, rien.
-- CE QU'ELLE NE FAIT PAS : aucune fonction créée ni modifiée, aucune table, aucun droit nouveau (le job tourne sous
--  le propriétaire de pg_cron, comme les autres jobs ; la fonction reste service_role seul) ; aucun DELETE, DROP ni
--  TRUNCATE de données ; aucune clé read_from posée (AUS) ; aucun autre job touché.
-- ALLUMAGE (décision, pas ici) :
--  update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"abwesenheit:au_fehlt_server_1130":"an"}'::jsonb
--   where key = 'read_from';
-- ROLLBACK : supabase/rollback/20261130170100_abwesenheit_au_fehlt_cron_inverse.sql (JAMAIS JOUÉ D'OFFICE).
-- Banc : src/__tests__/l5/au-fehlt-cron-pglite.test.js
-- =============================================================================
do $$
begin
  if exists (select 1 from pg_catalog.pg_extension where extname = 'pg_cron') then
    if exists (select 1 from cron.job where jobname = 'au-fehlt-server') then
      perform cron.unschedule('au-fehlt-server');
    end if;
    perform cron.schedule('au-fehlt-server', '7 4,5 * * *',
      $job$ select public.au_fehlt_server_ticken(now(), true) $job$);
  else
    raise notice 'pg_cron absent — job "au-fehlt-server" à planifier au staging/prod.';
  end if;
end $$;
