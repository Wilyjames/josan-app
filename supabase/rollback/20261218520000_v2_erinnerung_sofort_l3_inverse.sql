-- =============================================================================
-- INVERSE de 20261218520000_v2_erinnerung_sofort_l3.sql — n'efface aucune donnée.
-- Retire le déclencheur sur app_state et les deux fonctions nées ici. Les cloches déjà retirées restent retirées (un retrait
-- n'est jamais défait) ; les relances reprennent leur seul rythme d'hier (le tick de 07:23 Berlin).
-- =============================================================================
drop trigger if exists v2_erinnerung_sofort on public.app_state;
drop function if exists public.v2_erinnerung_sofort_zurueckziehen();
drop function if exists public.v2_erinnerung_sofort_an();
