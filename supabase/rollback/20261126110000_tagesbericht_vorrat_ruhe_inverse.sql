-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261126110000_tagesbericht_vorrat_ruhe.sql (Tagesbericht C4).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:vorrat_ruhe"] = "aus" (UPDATE ||) suffit à tout éteindre.
-- Cet inverse retire les 3 fonctions de la migration, rien d'autre : aucune table, aucune donnée, aucun droit touchés ;
-- les fonctions de C1-a et de D1 restent telles quelles.
-- =============================================================================
drop function if exists public.tagesbericht_vorrat_ruhe();
drop function if exists public.tagesbericht_vorrat_ruhe_familien();
drop function if exists public.tagesbericht_vorrat_ruhe_an();
