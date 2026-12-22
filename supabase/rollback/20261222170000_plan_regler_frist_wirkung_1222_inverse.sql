-- =============================================================================
-- INVERSE de 20261222170000_plan_regler_frist_wirkung_1222 (C2-PLAN-REGLER, 22.12.2026) : retire la seule fonction neuve (lecture).
-- Aucune donnée n'est touchée. Sans elle, le Planspiel dit « Wirkung in Stunden nicht berechenbar ». Idempotent.
-- =============================================================================
drop function if exists public.zwilling_frist_wirkung(text, numeric, int, text);
