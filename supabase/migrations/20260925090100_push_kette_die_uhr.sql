-- =============================================================================
-- 20260925090100_push_kette_die_uhr.sql : L HORLOGE DU PUSH.
-- =============================================================================
-- Suppose 20260925090000_push_kette_zustellung.sql (push_uhr, push_uhr_ticken,
-- le secret ne dans Vault). Pose les deux extensions et DEUX taches planifiees,
-- et rien d autre. Le monde ne pousse toujours rien apres elle : push_uhr.aktiv
-- reste false et push_uhr.dispatch_url reste vide, tant que l outil
--   node scripts/v10/balayage/push-uhr-stellen.mjs <monde> --anwenden
-- n a pas pose l adresse de CE monde, fait une sonde reussie, puis leve
-- l interrupteur. Le tic tourne donc des maintenant, mais il rend « aus ».
--
-- COUT. Un tic par minute : 1 440 petites transactions par jour dans la base.
-- La fonction de bord n est appelee que lorsqu un avis attend un appareil
-- connu, ou pour une sonde toutes les quinze minutes au plus (96 par jour).
-- L historique de pg_cron (1 440 lignes par jour) est vide au-dela de trois
-- jours par la seconde tache ; pg_net oublie ses reponses apres six heures.
--
-- CE QUI N EST PAS PLANIFIE ICI, EXPRES. Les trois taches dormantes des
-- migrations du 17 et du 18.07 (event-log-partitionen, erinnerungen-
-- verarbeiten, dokumente-ablauf) ne sont PAS rattrapees : deux d entre elles
-- creent des avis, donc des pushes. Les planifier est une decision a part.
-- =============================================================================

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- pg_net ouvre, a son installation, l usage du schema net a anon et a
-- authenticated (evenement extensions.grant_pg_net_access, mesure le 24.09).
-- Personne d autre que le proprietaire de l horloge n a a envoyer des requetes
-- HTTP depuis la base. Sans droit suffisant, ces retraits ne sont que des
-- avertissements : l outil push-uhr-stellen relit le droit reel et le dit.
revoke execute on all functions in schema net from public, anon, authenticated;
revoke usage on schema net from anon, authenticated;

-- Le tic. Le texte de la commande ne porte rien de secret : cron.log_statement
-- est « on » dans les deux mondes, il s ecrit au journal de la base.
select cron.schedule('push-uhr', '* * * * *', 'select public.push_uhr_ticken()');

-- Le balai de l historique de pg_cron (le tic y ecrit une ligne par minute).
select cron.schedule('push-uhr-kehraus', '17 3 * * *',
  'delete from cron.job_run_details where end_time < now() - interval ''3 days''');
