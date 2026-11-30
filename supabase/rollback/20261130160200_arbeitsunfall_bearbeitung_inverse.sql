-- =============================================================================
-- INVERSE de 20261130160200_arbeitsunfall_bearbeitung.sql — audit L6, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Immédiat, sans DDL : update public.app_config set value = value - 'arbeitsunfall:bearbeitung_1130' where key = 'read_from';
-- Complet : la fonction et l'interrupteur s'en vont. Les COLONNES restent (registre légal : ce qui
-- y a été noté — date de l'Unfallanzeige — ne se jette pas) ; aucun DELETE.
-- =============================================================================
drop function if exists public.verbandbuch_bearbeiten(uuid, text, date);
drop function if exists public.arbeitsunfall_bearbeitung_an();
