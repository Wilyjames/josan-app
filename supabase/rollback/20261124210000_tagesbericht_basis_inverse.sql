-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261124210000_tagesbericht_basis.sql (Tagesbericht, lot 1).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:modul"] = "aus" (UPDATE ||) suffit à
-- tout éteindre. Cet inverse retire en plus les fonctions ; les TABLES RESTENT (aucune donnée perdue :
-- on archive, on ne supprime pas) et se relisent si la migration est rejouée (re-aller).
-- =============================================================================
drop function if exists public.tagesbericht_stamm_schreiben(jsonb);
drop function if exists public.tagesbericht_stamm_lesen();
drop function if exists public.tagesbericht_team(date, date);
drop function if exists public.tagesbericht_tag_schreiben(date, jsonb, int);
drop function if exists public.tagesbericht_lesen(uuid, date, date);
drop function if exists public.tagesbericht_tag_json(uuid);
drop function if exists public.tagesbericht_zeit(text, text);
drop function if exists public.tagesbericht_themen_am(uuid, date);
drop function if exists public.tagesbericht_konto();
drop function if exists public.tagesbericht_heute();
drop function if exists public.tagesbericht_an();
