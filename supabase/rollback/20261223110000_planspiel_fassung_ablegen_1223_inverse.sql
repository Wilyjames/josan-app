-- =============================================================================
-- INVERSE de 20261223110000_planspiel_fassung_ablegen_1223 (C2-VITESSE-SERVEUR, 23.12.2026) : retire la seule fonction neuve.
-- La table planspiel_fassung et ses lignes (h95) restent. Sans la fonction, la page s'ouvre sur la lecture déjà rangée. Idempotent.
-- =============================================================================
drop function if exists public.planspiel_fassung_ablegen(text, timestamptz, jsonb);
