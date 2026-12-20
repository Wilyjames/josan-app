-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125260000_tagesbericht_auftrag.sql (Tagesbericht G1 · Auftrag).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:auftrag"] = "aus" (UPDATE ||) suffit à tout
-- éteindre (42501). Cet inverse retire en plus les 11 fonctions (ordre inverse) ; les TABLES
-- tagesbericht_funktion_abteilungen, tagesbericht_auftraege et tagesbericht_auftrag_empfang RESTENT avec leurs
-- lignes (on archive, on ne supprime pas ; aucune donnée perdue) et se relisent si la migration est rejouée
-- (re-aller). Les todos nés d'un Auftrag restent des todos de state:koordination, intouchés.
-- La porte e18_01 n'est pas touchée (ce lot ne l'a jamais armée).
-- =============================================================================
drop function if exists public.tagesbericht_auftrag_auskunft();
drop function if exists public.tagesbericht_auftrag_uebernehmen(text);
drop function if exists public.tagesbericht_auftraege_lesen(date);
drop function if exists public.tagesbericht_auftrag_anlegen(text, text, timestamptz);
drop function if exists public.tagesbericht_auftrag_abteilung_setzen(text, text);
drop function if exists public.tagesbericht_auftrag_json(text, text, uuid);
drop function if exists public.tagesbericht_auftrag_sicht(uuid, date);
drop function if exists public.tagesbericht_auftrag_traeger(uuid, date);
drop function if exists public.tagesbericht_auftrag_konto();
drop function if exists public.tagesbericht_auftrag_quittung_stunden();
drop function if exists public.tagesbericht_auftrag_an();
