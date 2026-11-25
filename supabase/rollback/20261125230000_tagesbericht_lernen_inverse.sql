-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125230000_tagesbericht_lernen.sql (Tagesbericht G3, Lernen).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:lernen"] = "aus" (UPDATE ||) suffit à tout
-- éteindre. Cet inverse retire en plus les 5 fonctions (ordre inverse) ; la TABLE
-- public.tagesbericht_lernentscheide RESTE avec ses décisions (aucune donnée perdue, jamais de DELETE) et se
-- relit si la migration est rejouée (re-aller) : une proposition refusée ne revient toujours pas. Les tâches
-- fixes acceptées restent au référentiel (tagesbericht_themen), comme toute tâche posée par l'op « thema ».
-- Le droit sonder.tagesbericht_lernen_entscheiden RESTE au catalogue et dans role_permissions (sans RPC, il
-- n'ouvre plus rien ; un retrait de droit se décide dans la matrice des droits, pas par un retour de migration ;
-- même règle que l'inverse de 20261124230000). Au re-aller, il n'est pas resemé (premier passage seulement).
-- =============================================================================
drop function if exists public.tagesbericht_lernen_ablehnen(text, text, text);
drop function if exists public.tagesbericht_lernen_annehmen(text, text, text, date);
drop function if exists public.tagesbericht_lernen_lesen();
drop function if exists public.tagesbericht_lernen_konto();
drop function if exists public.tagesbericht_lernen_an();
