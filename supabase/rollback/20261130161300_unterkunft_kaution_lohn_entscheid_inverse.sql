-- =============================================================================
-- INVERSE de 20261130161300_unterkunft_kaution_lohn_entscheid.sql — audit L6 v2, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE. Immédiat : update public.app_config set value = value - 'unterkunft:kaution_lohn_entscheid_1130' where key = 'read_from';
-- Complet : ci-dessous (le déclencheur, avec sa clause WHEN, puis la fonction). Les cloches de retour déjà posées restent ; aucun DELETE.
-- =============================================================================
drop trigger if exists trg_85_kaution_lohn_entscheid on public.notifications;
drop function if exists public.unterkunft_kaution_entscheid_melden();
