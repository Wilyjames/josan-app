-- INVERSE de 20261224013000_fuhrpark_papierkorb_sicht_1224 : la règle « papierkorb » quitte la spec, l'état gardé et la fonction.
-- D'ABORD éteindre fuhrpark:papierkorb_1224 ET vérifier que state:fuhrpark ne porte plus de corbeille : sans cette règle le champ
-- serait visible de tout le bureau, coûts compris. La migration refuse tant qu'une corbeille pleine existe. Rejouable.
do $do$
declare
  v_regel constant jsonb := '{"recht": "fuhrpark.voll_lesen", "pfade": [["papierkorb"]]}'::jsonb;
  v_weg text := E'               jsonb_build_object(''recht'', ''fuhrpark.voll_lesen'', ''pfade'', ''[["papierkorb"]]''::jsonb),\n';
  v_def text;
begin
  if exists (select 1 from public.app_state a where a.key = 'state:fuhrpark' and a.value::jsonb -> 'papierkorb' is not null
              and a.value::jsonb -> 'papierkorb' not in ('[]'::jsonb, 'null'::jsonb)) then
    raise exception 'papierkorb fuhrpark : la corbeille n''est pas vide — la règle qui la cache reste' using errcode = 'P0001';
  end if;
  update public.app_state_eigen_spec
     set spec = jsonb_set(spec, '{dispo,ohne}', (select coalesce(jsonb_agg(x order by n), '[]') from jsonb_array_elements(spec #> '{dispo,ohne}') with ordinality t(x, n) where x <> v_regel))
   where grundschluessel = 'state:fuhrpark' and jsonb_typeof(spec #> '{dispo,ohne}') = 'array';
  if to_regclass('public.fuhrpark_fs_vorher') is not null then
    update public.fuhrpark_fs_vorher
       set dispo = jsonb_set(dispo, '{ohne}', (select coalesce(jsonb_agg(x order by n), '[]') from jsonb_array_elements(dispo -> 'ohne') with ordinality t(x, n) where x <> v_regel))
     where id = 1 and jsonb_typeof(dispo -> 'ohne') = 'array';
  end if;
  if to_regprocedure('public.fuhrpark_fs_anwenden()') is null then return; end if;
  v_def := pg_get_functiondef('public.fuhrpark_fs_anwenden()'::regprocedure);
  if position(v_weg in v_def) > 0 then execute replace(v_def, v_weg, ''); end if;
end
$do$;
