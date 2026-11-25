-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125270000_tagesbericht_ablauf.sql (Tagesbericht G2 · Ablauf).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:ablauf"] = "aus" (UPDATE ||) suffit à tout
-- éteindre. Cet inverse retire en plus les 8 fonctions (ordre inverse) ; la TABLE public.tagesbericht_ablaeufe
-- RESTE avec ses modèles, sa RLS, ses droits et sa ligne tabellen_klassen (aucune donnée perdue, on archive,
-- on ne supprime pas) et se relit si la migration est rejouée (re-aller). Les dossiers `funktion_folge` de
-- state:ketten et leurs tâches ne sont pas touchés (ils portent leur copie figée ; les relais déjà
-- inscrits par leurs porteurs restent au dossier, comme ceux inscrits par la GF).
-- Note D : tagesbericht_ablauf_traeger est l'appel PROPRE à G2 de la règle de D1 (qui porte une fonction ce jour-là).
-- Cet inverse ne touche JAMAIS public.tagesbericht_traeger_am(text, date), qui appartient à D1 (20261125200000) et
-- reste posée (la garde P0001 de l'aller l'exige au re-aller).
-- =============================================================================
drop function if exists public.tagesbericht_ablauf_weitergabe_eintragen(text, integer);
drop function if exists public.tagesbericht_ablauf_empfaenger(text, date);
drop function if exists public.tagesbericht_ablauf_schreiben(jsonb);
drop function if exists public.tagesbericht_ablaeufe_lesen();
drop function if exists public.tagesbericht_ablauf_json(text);
drop function if exists public.tagesbericht_ablauf_traeger(text, date);
drop function if exists public.tagesbericht_ablauf_konto();
drop function if exists public.tagesbericht_ablauf_an();
