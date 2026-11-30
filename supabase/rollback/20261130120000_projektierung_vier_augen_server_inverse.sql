-- =============================================================================
-- ROLLBACK de 20261130120000_projektierung_vier_augen_server.sql
-- Le déclencheur et sa fonction partent ; rien d'autre n'avait changé (aucun droit, aucune table).
-- Le champ `planKonten` déjà écrit dans des enveloppes de dossier reste (inerte : le client ne le lit pas) —
-- aucune donnée n'est retirée. Idempotent.
-- Plus simple encore, sans ce fichier : retirer la valeur
--   update public.app_config set value = value - 'projektierung:vier_augen_server_1130' where key = 'read_from';
-- =============================================================================
drop trigger if exists trg_18p_projektierung_vier_augen on public.app_state;
drop function if exists public.projektierung_vier_augen_trg();
