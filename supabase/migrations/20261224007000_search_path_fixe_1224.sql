-- 20261224007000 · S4 (audit du serveur, 24.12.) : les 19 fonctions sans search_path fixe que PostgreSQL appelle vraiment le reçoivent.
-- Les 19 autres sont de petites fonctions SQL qu'il INTÈGRE dans la requête : un « set » le leur interdit (au banc,
-- la page d'historique passe de 0,95 à 3,2 s). Aucune n'est SECURITY DEFINER : elles gardent le chemin de qui les appelle.
-- Aucun corps, aucun droit, aucune volatilité ne change. La valeur est celle d'une session de l'app (public, extensions),
-- avec pg_temp en dernier. Rejouable. Inverse : supabase/rollback/20261224007000_search_path_fixe_1224_inverse.sql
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
      raise notice 'search_path_fixe_1224 : % absente, passée', f;
      continue;
    end if;
    execute format('alter function %s set search_path = public, extensions, pg_temp', to_regprocedure(f));
  end loop;
end $$;
