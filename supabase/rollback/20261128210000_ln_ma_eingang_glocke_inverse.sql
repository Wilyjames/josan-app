-- =============================================================================
-- Inverse exact de 20261128210000_ln_ma_eingang_glocke.sql.
-- Les cloches déjà posées restent (public.notifications) ; elles se retirent par
-- leurs portes habituelles (acceptation, refus, retrait du dépôt).
-- =============================================================================
drop trigger if exists trg_97_ln_ma_eingang_glocke on public.app_state;
drop function if exists public.ln_ma_eingang_glocke_trg();
