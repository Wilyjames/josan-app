-- =============================================================================
-- INVERSE de 20261128900300_netz_vorschlaege.sql — jamais joué d'office.
-- Les fonctions tombent ; les DEUX TABLES RESTENT avec leurs lignes (aucune donnée touchée) et se relisent au
-- re-aller. Si une tâche planifiée appelle tagesbericht_netz_ticken, la retirer D'ABORD (acte de M3) :
--   select cron.unschedule('netz-vorschlaege');
-- =============================================================================
drop function if exists public.tagesbericht_netz_ticken();
drop function if exists public.tagesbericht_netz_vorschlag_entscheiden(uuid, text);
drop function if exists public.tagesbericht_netz_vorschlaege_lesen();
drop function if exists public.tagesbericht_netz_vorschlaege_schreiben(jsonb, timestamptz, jsonb);
drop function if exists public.tagesbericht_netz_lage(timestamptz);
drop function if exists public.tagesbericht_netz_an();
