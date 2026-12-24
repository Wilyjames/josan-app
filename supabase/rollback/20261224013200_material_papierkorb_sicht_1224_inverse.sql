-- Retour de 20261224013200 (JUMEAU-3). D'ABORD éteindre material:papierkorb_1224 et vérifier que state:material.papierkorb
-- est vide : sinon la part du Mitarbeiter montrerait ce qui y reste.
do $do$
declare v_def text := pg_get_functiondef('public.app_state_ma_material_sicht(jsonb, text, text)'::regprocedure);
begin
  if position(' - ''papierkorb''' in v_def) = 0 then return; end if;
  execute replace(v_def, ' - ''papierkorb''', '');
  if to_regclass('public.kv_lese_teil') is not null then
    update public.kv_lese_teil set kv_version = -1
     where public.app_state_grundschluessel(schluessel) = 'state:material' and kv_version <> -1;
  end if;
end
$do$;
