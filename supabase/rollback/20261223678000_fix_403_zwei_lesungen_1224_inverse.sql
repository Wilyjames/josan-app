-- INVERSE de 20261223678000_fix_403_zwei_lesungen_1224 : la greffe 678000 sort, le corps d'avant revient à l'octet. Rejouable, aucune donnée touchée.
do $do$
declare v_def text; r record; v_a int; v_b int;
begin
  for r in select * from (values ('public.zwilling_eine_hand_lesen()'), ('public.zwilling_auftraege_lesen(text[])')) as t(f) loop
    if to_regprocedure(r.f) is null then continue; end if;
    v_def := pg_get_functiondef(to_regprocedure(r.f));
    v_a := position('  -- 678000 FIX-403 :' in v_def);
    if v_a = 0 then continue; end if;
    v_b := position(E'    end;\n  end if;\n' in substr(v_def, v_a));
    if v_b = 0 then raise exception '678000 inverse : fin de la greffe introuvable dans %', r.f using errcode = 'P0001'; end if;
    execute substr(v_def, 1, v_a - 1) || substr(v_def, v_a + v_b - 1 + length(E'    end;\n  end if;\n'));
  end loop;
end
$do$;
