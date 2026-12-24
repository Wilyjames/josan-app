-- Inverse de 20261224007000 : ces fonctions n'avaient aucun search_path propre.
do $$
declare
  f text;
  liste constant text[] := array[
    'public.app_state_eigen_id(jsonb,jsonb)',
    'public.app_state_eigen_ist(jsonb,jsonb,text[],text,jsonb,text)',
    'public.app_state_eigen_mischen(jsonb,jsonb,jsonb,text[],text)',
    'public.app_state_eigen_projektion(jsonb,jsonb,text[],text)',
    'public.app_state_eigen_zeigen(jsonb,jsonb,boolean,text[])',
    'public.app_state_fn_code(text,jsonb)',
    'public.app_state_fn_kontext(jsonb)',
    'public.app_state_js_tag(jsonb)',
    'public.app_state_ma_ich_streng(jsonb,text[],text[],text,text)',
    'public.app_state_ma_leer_typ(text,jsonb,jsonb)',
    'public.app_state_ma_lnanfragen_sicht(jsonb,text,text)',
    'public.app_state_ma_sakrakanal_sicht(jsonb,text,text)',
    'public.app_state_ma_woche_im_fenster(text)',
    'public.dokument_status_wert(date,integer[])',
    'public.dokument_typ_gedeckt(uuid,uuid)',
    'public.dokumente_versionen_etwas(json)',
    'public.dokumente_versionen_ts(text)',
    'public.dokumente_vorversionen_plan_text(text)',
    'public.planbar_medizinisch_fenster(date)'
  ];
begin
  foreach f in array liste loop
    -- une fonction absente de ce monde est passée, et dite
    if to_regprocedure(f) is null then
      raise notice 'search_path_fixe_1224 (inverse) : % absente, passée', f;
      continue;
    end if;
    execute format('alter function %s reset search_path', to_regprocedure(f));
  end loop;
end $$;
