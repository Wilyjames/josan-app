-- =============================================================================
-- INVERSE de 20261128210000_netz_draht_entscheidungen.sql — jamais joué d'office.
-- Les trois fonctions tombent ; la TABLE RESTE avec ses décisions (aucune donnée touchée) et se relit au re-aller.
-- =============================================================================
drop function if exists public.tagesbericht_draht_entscheiden(text, text, int, int);
drop function if exists public.tagesbericht_draehte_lesen();
drop function if exists public.tagesbericht_draht_json(text);
