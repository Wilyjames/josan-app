-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125300000_tagesbericht_zielgespraech.sql (Tagesbericht E4 ·
-- Zielgespräch). JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:zielgespraech"] = "aus"
-- (UPDATE ||) suffit à tout éteindre. Cet inverse retire en plus les 8 fonctions (ordre inverse) ; les TABLES
-- tagesbericht_zielgespraeche et tagesbericht_zielgespraech_ziele RESTENT avec leurs valeurs (aucune donnée
-- perdue, aucun DELETE) et se relisent au re-aller ; les Entwicklungsziele convenus restent dans
-- tagesbericht_ziele (E). À jouer AVANT les inverses de E (20261125240000) et de B (20261125220000), dont ce
-- lot appelle les fonctions. Aucune fonction de E ni de B n'est touchée ici.
-- =============================================================================
drop function if exists public.tagesbericht_zielgespraeche_uebersicht();
drop function if exists public.tagesbericht_zielgespraech_schreiben(jsonb);
drop function if exists public.tagesbericht_zielgespraech_lesen(uuid);
drop function if exists public.tagesbericht_zielgespraech_json(uuid, uuid);
drop function if exists public.tagesbericht_zielgespraech_protokoll_pruefen(uuid, jsonb);
drop function if exists public.tagesbericht_zielgespraech_ziel_sichtbar(uuid, uuid);
drop function if exists public.tagesbericht_zielgespraech_konto();
drop function if exists public.tagesbericht_zielgespraech_an();
