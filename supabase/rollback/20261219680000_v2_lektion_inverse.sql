-- ============================================================
--  INVERSE de supabase/migrations/20261219680000_v2_lektion.sql (K-R9, compte 3, 19.12.2026).
--  Retire la table v2_lektion (et ses leçons notées), son déclencheur, ses règles et ses trois fonctions.
--  Rien d'autre n'en dépend : aucune autre table, aucune autre fonction ne la lit.
-- ============================================================
drop table if exists public.v2_lektion;
drop function if exists public.v2_lektion_garde();
drop function if exists public.v2_lektion_entscheider();
drop function if exists public.v2_lernen_an();
