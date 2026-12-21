-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261124220000_tagesbericht_import.sql (Tagesbericht, lot 4).
-- JAMAIS posé d'office. D'abord : la clé read_from["tagesbericht:modul"] = "aus" (UPDATE ||) suffit à
-- tout éteindre. Cet inverse retire en plus la RPC d'import ; la colonne `quelle` RESTE (aucune donnée
-- perdue : les jours repris gardent leur origine) et le re-aller la retrouve telle quelle
-- (add column if not exists).
-- =============================================================================
drop function if exists public.tagesbericht_import(uuid, jsonb);
