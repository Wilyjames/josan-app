-- =============================================================================
-- INVERSE de 20261222140000_v2_erinnerung_antwort_1222.sql — n'efface aucune donnée.
-- Retire les quatre déclencheurs, l'index partiel et les cinq fonctions nées ici. Les cloches déjà retirées le restent ; les autres reprennent
-- leur vie d'hier (elles restent jusqu'à la lecture).
-- =============================================================================
drop trigger if exists v2_erinnerung_antwort on public.app_state;
drop trigger if exists v2_erinnerung_antwort on public.notifications;
drop trigger if exists v2_erinnerung_antwort on public.ma_checkin_status;
drop trigger if exists v2_erinnerung_antwort on public.team_anforderung_empfaenger;
drop function if exists public.v2_erinnerung_antwort_nachfass();
drop function if exists public.v2_erinnerung_antwort_meldung();
drop function if exists public.v2_erinnerung_antwort_checkin();
drop function if exists public.v2_erinnerung_antwort_anforderung();
drop function if exists public.v2_erinnerung_antwort_an();
drop index if exists public.notifications_qm_nachfass_offen_idx;
