-- K-R6 (compte 3, 19.12.2026) — INVERSE de supabase/migrations/20261219683100_v2_ein_ausfuehrer_1219.sql.
-- Retire le déclencheur et ses deux fonctions ; aucune donnée n'a été écrite par la migration (rien à restaurer).
-- Les ordres déjà posés restent tels quels (nie löschen).
drop trigger if exists v2_auftrag_braucht_entscheidung on public.zwilling_auftraege;
drop function if exists public.v2_auftrag_braucht_entscheidung();
drop function if exists public.v2_ein_ausfuehrer_an();
