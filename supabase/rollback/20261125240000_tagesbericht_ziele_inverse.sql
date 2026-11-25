-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125240000_tagesbericht_ziele.sql (Tagesbericht E1 · Ziele).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:ziele"] = "aus" (UPDATE ||) suffit à tout
-- éteindre. Cet inverse retire en plus le trigger R2 de tagesbericht_eintraege et les 12 fonctions (ordre inverse) ; les TABLES tagesbericht_ziele,
-- tagesbericht_ziel_schritte, tagesbericht_ziel_messpunkte et les COLONNES tagesbericht_eintraege.ziel_id /
-- hindernis_art RESTENT avec leurs valeurs (aucune donnée perdue, aucun DELETE) et se relisent au re-aller.
-- tagesbericht_tag_schreiben, tagesbericht_lesen, tagesbericht_team ne sont pas touchées (jamais redéfinies).
-- =============================================================================
drop function if exists public.tagesbericht_hindernis_auszuege(text, text, date, date);
drop function if exists public.tagesbericht_ziele_jauge(date, date);
drop function if exists public.tagesbericht_zielbezug_schreiben(date, jsonb);
drop function if exists public.tagesbericht_messpunkt_schreiben(uuid, date, int, text);
drop function if exists public.tagesbericht_ziele_schreiben(jsonb);
drop function if exists public.tagesbericht_ziele_lesen(date, date);
drop function if exists public.tagesbericht_ziel_json(uuid);
drop function if exists public.tagesbericht_werktag_nr(date);
drop function if exists public.tagesbericht_hindernis_arten();
drop function if exists public.tagesbericht_ziele_konto();
drop function if exists public.tagesbericht_ziele_an();
drop trigger if exists tagesbericht_eintraege_hindernis_ohne_text on public.tagesbericht_eintraege;
drop function if exists public.tagesbericht_hindernis_ohne_text();
