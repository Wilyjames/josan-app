-- INVERSE de 20261223666000 : retire la greffe des deux fonctions, au caractère. Rejouable : sans greffe, rien. Aucune donnée.
do $do$
declare
  v_oid regprocedure; v_def text; r record;
begin
  for r in select * from (values
    ($q$public.zwilling_auftraege_lesen(text[])$q$, $q$  ich := public.zwilling_regler_garde();
$q$, $q$  -- 666000 FIX-403 (24.12.2026) : wie 20261218560000 : unter read_from["fix:403_rest_1218"] = "an" bekommt ein Konto, das die Prüfung unten ablehnt, die LEERE Form statt 42501 ; sonst wie vorher
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_regler_garde();
    exception when insufficient_privilege then return '[]'::jsonb;
    end;
  end if;
$q$),
    ($q$public.zwilling_eine_hand_lesen()$q$, $q$  if public.perf_zwilling_eine_hand_lesen_1222_an() then return public.zwilling_eine_hand_lesen_1222(); end if;$q$, $q$  -- 666000 FIX-403 (24.12.2026) : wie 20261218560000 : unter read_from["fix:403_rest_1218"] = "an" bekommt ein Konto, das die Prüfung unten ablehnt, die LEERE Form statt 42501 ; sonst wie vorher
  if coalesce((select c.value ->> 'fix:403_rest_1218' from public.app_config c where c.key = 'read_from'), '') = 'an' then
    begin
    perform public.zwilling_eine_hand_garde();
    exception when insufficient_privilege then return jsonb_build_object('kette', '{}'::jsonb, 'modell', '{}'::jsonb, 'dauerauftrag', null, 'band', '{}'::jsonb);
    end;
  end if;
$q$)
  ) as t(f, anker, greffe) loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then continue; end if;
    v_def := pg_get_functiondef(v_oid);
    if position(r.greffe in v_def) = 0 then continue; end if;
    execute replace(v_def, r.greffe, '');
  end loop;
end
$do$;
