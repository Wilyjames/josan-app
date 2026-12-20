-- =============================================================================
-- INVERSE de 20261128900400_netz_d2_fuhrpark.sql — jamais joué d'office.
-- La fonction de lecture tombe ; aucune donnée n'est touchée. La fonction edge netz-vorschlaege ignore une
-- fonction absente : rien d'autre à faire. Les propositions déjà écrites restent (table de 900300).
-- =============================================================================
drop function if exists public.tagesbericht_netz_ereignisse_fuhrpark();
