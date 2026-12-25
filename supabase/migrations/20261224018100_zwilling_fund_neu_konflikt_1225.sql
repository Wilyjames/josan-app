-- =============================================================================
-- 20261224018100 · CONCEPT 1 N° 6 (25.12.2026, ZWILLING-SMART-3) — DIE LISTE AUS 20261224018000 BEKOMMT EINEN ZWEITEN SCHRITT : « PLANUNGSFALL ERLEDIGEN ».
--   Ein Fall « Person fehlt, ist aber eingeplant », dessen Konflikt weg ist, schließt sich nach der Einspruchsfrist. Ist die Person inzwischen wieder eingeplant, geht der
--   Auftrag nicht los und wird nach 24 Stunden mit Begründung zurückgezogen. Nur die Liste ändert sich. Nach 20261224018000.
--   Inverse : supabase/rollback/20261224018100_zwilling_fund_neu_konflikt_1225_inverse.sql.
-- =============================================================================
create or replace function public.zwilling_fund_neu_gesten()
returns text[] language sql immutable set search_path = '' as $$
  select array['ln.ln.anfordern.lnAnfordern', 'pl.bestaetigung.abwesenheitKonflikt.planungsfallErledigen'];
$$;
revoke all on function public.zwilling_fund_neu_gesten() from public, anon, authenticated;
grant execute on function public.zwilling_fund_neu_gesten() to service_role;
