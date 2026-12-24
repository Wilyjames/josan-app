-- INVERSE de 20261224013100 : la greffe et la fonction partent. D'ABORD éteindre fuhrpark:papierkorb_1224 : sans la greffe, une
-- suppression faite par la part « dispo » remplacerait toute la corbeille. Rejouable.
do $do$
declare
  v_def text;
  v_weg text := E'      v_aus := public.app_state_fuhrpark_korb(v_voll, v_aus);   -- 013100 : la corbeille, remplie par le serveur\n';
begin
  if coalesce((select c.value ->> 'fuhrpark:papierkorb_1224' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    raise exception '013100 : fuhrpark:papierkorb_1224 est allumée — l''éteindre d''abord' using errcode = 'P0001';
  end if;
  if to_regprocedure('public.app_state_eigen_schreiben(text, text, bigint)') is not null then
    v_def := pg_get_functiondef('public.app_state_eigen_schreiben(text, text, bigint)'::regprocedure);
    if position(v_weg in v_def) > 0 then execute replace(v_def, v_weg, ''); end if;
  end if;
end
$do$;
drop function if exists public.app_state_fuhrpark_korb(jsonb, jsonb);
