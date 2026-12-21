-- =============================================================================
-- INVERSE (ROLLBACK) de supabase/migrations/20261124130000_planung_vertrag_lesen_einsatzleiter.sql
-- (HOTFIX 24.11.2026, M8, ordre direct du propriétaire ; demandé par M3 ax1z).
-- JAMAIS posé d'office : versé dans la branche seulement, pour exister AVANT qu'on en ait besoin.
-- Remet app_state_eigen_spec['app:stammdaten'] à la règle d'avant : ["mitarbeiter","*fremd","vertrag"] revient dans
-- la règle « lohn.betraege_lesen|personal.select|mitarbeiter.write » et la règle « …|plan.anlegen » est retirée.
-- Aucun autre chemin, aucune autre règle ne bouge ; role_permissions n'est pas touché. Rejouable : ne fait rien si
-- la règle « …|plan.anlegen » n'existe pas. Effet : l'Einsatzleiter relit « kein Vertrag » (l'état d'avant 12:58Z).
-- =============================================================================
do $$
declare
  v_spec jsonb;
  v_alt  constant text := 'lohn.betraege_lesen|personal.select|mitarbeiter.write';
  v_neu  constant text := 'lohn.betraege_lesen|personal.select|mitarbeiter.write|plan.anlegen';
  v_pfad constant jsonb := '["mitarbeiter","*fremd","vertrag"]'::jsonb;
  v_ohne jsonb := '[]'::jsonb;
  r jsonb;
begin
  select spec into v_spec from public.app_state_eigen_spec where grundschluessel = 'app:stammdaten' for update;
  if v_spec is null then raise notice 'app:stammdaten sans spec : rien'; return; end if;
  if not exists (select 1 from jsonb_array_elements(coalesce(v_spec -> 'ohne', '[]')) x where x ->> 'recht' = v_neu) then
    raise notice 'règle plan.anlegen absente : rien'; return;
  end if;
  for r in select x from jsonb_array_elements(coalesce(v_spec -> 'ohne', '[]')) x loop
    if r ->> 'recht' = v_neu then continue; end if;
    if r ->> 'recht' = v_alt and not (r -> 'pfade') @> jsonb_build_array(v_pfad) then
      r := jsonb_set(r, '{pfade}', coalesce(r -> 'pfade', '[]'::jsonb) || jsonb_build_array(v_pfad));
    end if;
    v_ohne := v_ohne || jsonb_build_array(r);
  end loop;
  update public.app_state_eigen_spec
     set spec = jsonb_set(v_spec, '{ohne}', v_ohne),
         notiz = coalesce(notiz, '') || ' · INVERSE de 20261124130000 posé : vertrag de nouveau derrière lohn.betraege_lesen|personal.select|mitarbeiter.write.'
   where grundschluessel = 'app:stammdaten';
end $$;
