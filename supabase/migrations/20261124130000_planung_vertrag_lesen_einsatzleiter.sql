-- =============================================================================
-- HOTFIX 24.11.2026 (ordre direct du propriétaire, « hotfix urgent ») — L'EINSATZLEITER NE LISAIT
-- PAS LA VERTRAGSART : « Planung nach Vertrag » lui disait « kein Vertrag » alors que le contrat existe.
-- =============================================================================
-- MESURÉ EN PROD (lecture seule, 24.11 ~12:40Z) : app_state_eigen_spec['app:stammdaten'] retire
-- mitarbeiter[*fremd].vertrag à qui n'a ni lohn.betraege_lesen, ni personal.select, ni mitarbeiter.write.
-- role_permissions : einsatzleiter n'a AUCUN des trois. Le client lit donc chaque fiche sans `vertrag`,
-- vertragsWochenstunden() tombe sur « standard / fehlt » et l'écran écrit « ohne Vertrag ».
-- (administrator, geschaeftsfuehrung, teamleiter, verwaltung, lohn le lisaient déjà.)
--
-- LE GESTE : `vertrag` (la Vertragsart, ex. « voll », « geringfuegig36 » — un type, AUCUN montant) sort de
-- la règle « lohn.betraege_lesen|personal.select|mitarbeiter.write » et prend sa propre règle, ouverte en
-- plus à `plan.anlegen` (le droit de qui planifie : administrator, einsatzleiter, geschaeftsfuehrung,
-- teamleiter). steuerklasse et urlaubTage restent derrière la règle d'avant. Aucun droit neuf, aucun
-- role_permissions touché, aucun autre chemin. Rejouable (ne fait rien si la règle neuve existe).
--
-- ROLLBACK : remettre ["mitarbeiter","*fremd","vertrag"] dans la règle « lohn.betraege_lesen|personal.select|
-- mitarbeiter.write » et retirer la règle « …|plan.anlegen » (UPDATE de app_state_eigen_spec, une ligne).
-- =============================================================================
do $$
declare
  v_spec jsonb;
  v_alt  constant text := 'lohn.betraege_lesen|personal.select|mitarbeiter.write';
  v_neu  constant text := 'lohn.betraege_lesen|personal.select|mitarbeiter.write|plan.anlegen';
  v_ohne jsonb := '[]'::jsonb;
  r jsonb;
begin
  select spec into v_spec from public.app_state_eigen_spec where grundschluessel = 'app:stammdaten' for update;
  if v_spec is null then raise notice 'app:stammdaten sans spec : rien'; return; end if;
  if exists (select 1 from jsonb_array_elements(coalesce(v_spec -> 'ohne', '[]')) x where x ->> 'recht' = v_neu) then
    raise notice 'règle vertrag déjà posée : rien'; return;
  end if;
  for r in select x from jsonb_array_elements(coalesce(v_spec -> 'ohne', '[]')) x loop
    if r ->> 'recht' = v_alt then
      r := jsonb_set(r, '{pfade}', coalesce((select jsonb_agg(p) from jsonb_array_elements(r -> 'pfade') p
                                              where p <> '["mitarbeiter","*fremd","vertrag"]'::jsonb), '[]'::jsonb));
    end if;
    v_ohne := v_ohne || jsonb_build_array(r);
  end loop;
  v_ohne := v_ohne || jsonb_build_array(jsonb_build_object('recht', v_neu, 'pfade', '[["mitarbeiter","*fremd","vertrag"]]'::jsonb));
  update public.app_state_eigen_spec
     set spec = jsonb_set(v_spec, '{ohne}', v_ohne),
         notiz = coalesce(notiz, '') || ' · 24.11.2026 HOTFIX : mitarbeiter[*fremd].vertrag (Vertragsart) lisible aussi par plan.anlegen (Einsatzleiter, Planung nach Vertrag).'
   where grundschluessel = 'app:stammdaten';
end $$;
