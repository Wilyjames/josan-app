-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261125270000_tagesbericht_ablauf.sql (Tagesbericht G2 · Ablauf).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:ablauf"] = "aus" (UPDATE ||) suffit à tout
-- éteindre. Cet inverse retire en plus les 7 fonctions (ordre inverse) ; la TABLE public.tagesbericht_ablaeufe
-- RESTE avec ses modèles, sa RLS, ses droits et sa ligne tabellen_klassen (aucune donnée perdue, on archive,
-- on ne supprime pas) et se relit si la migration est rejouée (re-aller). Les dossiers `funktion_folge` de
-- state:ketten et leurs tâches ne sont pas touchés (ils portent leur copie figée).
-- Note D : tagesbericht_traeger_am est le STUB de l'étape D. Si D est posée APRÈS cette migration et redéfinit
-- la fonction, ne PAS jouer la ligne qui la retire (D en est alors propriétaire).
-- =============================================================================
drop function if exists public.tagesbericht_ablauf_empfaenger(text, date);
drop function if exists public.tagesbericht_ablauf_schreiben(jsonb);
drop function if exists public.tagesbericht_ablaeufe_lesen();
drop function if exists public.tagesbericht_ablauf_json(text);
drop function if exists public.tagesbericht_traeger_am(text, date);
drop function if exists public.tagesbericht_ablauf_konto();
drop function if exists public.tagesbericht_ablauf_an();
