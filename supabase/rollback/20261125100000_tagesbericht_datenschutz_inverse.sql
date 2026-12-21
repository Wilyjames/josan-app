-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125100000_tagesbericht_datenschutz.sql (Tagesbericht A+1a).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:datenschutz"] = "aus" (UPDATE ||) suffit à
-- tout éteindre. Cet inverse retire en plus les 7 fonctions (ordre inverse) ; les COLONNES
-- tagesbericht_personen.hinweis_fassung / hinweis_am RESTENT avec leurs valeurs (aucune donnée perdue) et
-- se relisent si la migration est rejouée (re-aller). Ce qu'un Schwärzen a retiré ne revient pas (Art. 17).
-- =============================================================================
drop function if exists public.tagesbericht_text_schwaerzen(uuid, date, uuid, text, int);
drop function if exists public.tagesbericht_auskunft(int);
drop function if exists public.tagesbericht_hinweis_bestaetigen(int);
drop function if exists public.tagesbericht_hinweis_lesen();
drop function if exists public.tagesbericht_datenschutz_konto();
drop function if exists public.tagesbericht_hinweis_fassung();
drop function if exists public.tagesbericht_datenschutz_an();
