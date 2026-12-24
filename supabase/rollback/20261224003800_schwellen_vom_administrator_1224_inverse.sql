-- Retour de 20261224003800 : 10, 30 et 5 de nouveau écrits en dur, les deux corps d'hier à l'octet ; les portes se ferment, rien n'est effacé.
do $do$
declare
  v_def text; v_n int; r record;
begin
  for r in select * from (values
    ('public.zwilling_autonomie_verlauf(text)', $q$    'erlaubt', case when a >= z4 and (k + f) * 20 <= (a + k + f) and f = 0 then 4
                    when a >= z3 and (k + f) * 10 <= (a + k + f) then 3 else 2 end)
    || case when z3 <> 10 or z4 <> 30 then jsonb_build_object('faelle_3', z3, 'faelle_4', z4) else '{}'::jsonb end
    from m, (select public.zwilling_schwelle_zahl('stufe3_faelle') z3, public.zwilling_schwelle_zahl('stufe4_faelle') z4) schwelle;$q$,
     $q$    'erlaubt', case when a >= 30 and (k + f) * 20 <= (a + k + f) and f = 0 then 4
                    when a >= 10 and (k + f) * 10 <= (a + k + f) then 3 else 2 end)
    from m;$q$),
    ('public.zwilling_stufe5_messwert(text)', $q$case when coalesce(v_n, 0) >= public.zwilling_schwelle_zahl('stufe5_faelle') and v_med is not null then greatest(1, ceil(v_med)) end, 'tage', 28, 'mindestens', public.zwilling_schwelle_zahl('stufe5_faelle'))$q$,
     $q$case when coalesce(v_n, 0) >= 5 and v_med is not null then greatest(1, ceil(v_med)) end, 'tage', 28, 'mindestens', 5)$q$)) w(f, alt, neu) loop
    if to_regprocedure(r.f) is null then raise notice '003800 : % fehlt, nichts zu tun', r.f; continue; end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.f)), E'\r', '');
    if position('zwilling_schwelle_zahl' in v_def) = 0 then continue; end if;
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    if v_n <> 1 then raise warning '003800 : Anker % mal gefunden (erwartet : 1), % bleibt, wie es ist', v_n, r.f; continue; end if;
    execute replace(v_def, r.alt, r.neu);
  end loop;
end
$do$;
do $zu$
begin
  if to_regprocedure('public.zwilling_schwellen_lesen()') is not null then revoke execute on function public.zwilling_schwellen_lesen() from authenticated; end if;
  if to_regprocedure('public.zwilling_schwelle_setzen(text, int, text)') is not null then revoke execute on function public.zwilling_schwelle_setzen(text, int, text) from authenticated; end if;
end
$zu$;
