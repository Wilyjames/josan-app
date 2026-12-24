-- INVERSE de 20261224004800_spiegeln_ohne_lesung_1224 : chaque fonction retrouve son corps d'avant, au caractère. Rejouable.
do $do$
declare
  r record; v_def text; v_n int; v_oid oid;
begin
  for r in select * from (values
    (1, 'public.zwilling_mein_zwilling_spiegeln()',
     $q$  -- 20261224004800 : les deux refus de tagesbericht_mein_zwilling_lesen, dans leur ordre, sans la lecture entière dont la réponse était jetée
  perform public.tagesbericht_konto();
  if not coalesce((select c.value ->> 'zwilling:mein_zwilling_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Mein digitaler Zwilling ist ausgeschaltet' using errcode = '55000';
  end if;$q$,
     $q$  perform public.tagesbericht_mein_zwilling_lesen();$q$)
  ) w(nr, f, alt, neu) order by nr loop
    v_oid := to_regprocedure(r.f);
    if v_oid is null then continue; end if;
    v_def := replace(pg_get_functiondef(v_oid), E'\r', '');
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then continue; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
