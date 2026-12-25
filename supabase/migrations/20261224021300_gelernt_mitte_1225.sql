-- =============================================================================
-- 20261224021300_gelernt_mitte_1225 · ZWILLING-SMART-3 (25.12.2026) · épreuve des moteurs, « Erfahrung »
-- ORDRE DU CHEF, 25.12. : « Il faut optimiser tous les 9 moteurs, ultra performants, ultra précis, juste. »
-- MESURÉ (src/__tests__/motoren-1225/erfahrung-pglite.test.js) : « gelöst, in der Mitte nach … Tagen » prenait la valeur du HAUT quand le nombre de cas est pair
--   (deux cas, 1 et 9 jours : 9 au lieu de 5). ICI : la vraie médiane (percentile_cont). Une seule expression de planspiel_motoren_lesen_1223 change, où que la fonction en soit
--   (20261223149100 a retouché sa garde) ; lecture seule, mêmes droits. Rejouable.
-- INVERSE : supabase/rollback/20261224021300_gelernt_mitte_1225_inverse.sql
-- =============================================================================
do $do$
declare
  v text := pg_get_functiondef('public.planspiel_motoren_lesen_1223()'::regprocedure);
  alt constant text := 'd.t[array_length(d.t, 1) / 2 + 1]';
  neu constant text := '(select percentile_cont(0.5) within group (order by m.w) from unnest(d.t) m(w))';
begin
  if strpos(v, neu) > 0 then return; end if;
  if strpos(v, alt) = 0 then raise exception 'planspiel_motoren_lesen_1223: Stelle nicht gefunden'; end if;
  execute replace(v, alt, neu);
end;
$do$;
