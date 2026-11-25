-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125280000_tagesbericht_vorschlag.sql (Tagesbericht F2).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:vorschlag"] = "aus" (UPDATE ||) suffit à tout
-- éteindre. Cet inverse retire en plus les 7 fonctions (ordre inverse) ; les COLONNES
-- tagesbericht_eintraege.herkunft et tagesbericht_personen.vorschlag_aus RESTENT avec leurs valeurs (aucune
-- donnée perdue, aucun DELETE) et se relisent si la migration est rejouée (re-aller).
-- =============================================================================
drop function if exists public.tagesbericht_vorschlag_abwahl(boolean);
drop function if exists public.tagesbericht_herkunft_setzen(date, uuid, text, text);
drop function if exists public.tagesbericht_herkunft_lesen(date);
drop function if exists public.tagesbericht_vorschlag_lesen(date);
drop function if exists public.tagesbericht_vorschlag_iso_tag(text);
drop function if exists public.tagesbericht_vorschlag_konto();
drop function if exists public.tagesbericht_vorschlag_an();
