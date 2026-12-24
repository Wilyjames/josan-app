-- Retour de 20261224003900 : netz_motor_ticken et netz_motor_einstellungen_setzen reprennent leurs bornes d'hier (500, 200, 50), à l'octet.
do $do$
declare
  v_def text; v_n int; v_da int; r record; v_neu boolean := false;
begin
  if to_regprocedure('public.netz_motor_ticken()') is null then raise notice '003900 inverse : netz_motor_ticken fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.netz_motor_ticken()'::regprocedure), E'\r', '');
  for r in select * from (values
    ($q$greatest(0, (w ->> 'max_aktionen_pro_lauf')::numeric::int)$q$,
     $q$greatest(0, least(500, (w ->> 'max_aktionen_pro_lauf')::numeric::int))$q$),
    ($q$greatest(0, (w ->> 'max_glocken_pro_lauf')::numeric::int)$q$,
     $q$greatest(0, least(200, (w ->> 'max_glocken_pro_lauf')::numeric::int))$q$),
    ($q$greatest(1, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)$q$,
     $q$greatest(1, least(50, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int))$q$)) w(alt, neu) loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    v_da := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n = 0 and v_da = 1 then continue; end if;   -- schon so
    if v_n <> 1 then raise warning '003900 inverse : Anker % mal gefunden (erwartet : 1), netz_motor_ticken bleibt, wie es ist', v_n; return; end if;
    v_def := replace(v_def, r.alt, r.neu); v_neu := true;
  end loop;
  if v_neu then execute v_def; end if;
end $do$;

do $do$
declare
  v_def text; v_n int; v_da int; r record; v_neu boolean := false;
begin
  if to_regprocedure('public.netz_motor_einstellungen_setzen(jsonb, text, int)') is null then raise notice '003900 inverse : netz_motor_einstellungen_setzen fehlt, nichts zu tun'; return; end if;
  v_def := replace(pg_get_functiondef('public.netz_motor_einstellungen_setzen(jsonb, text, int)'::regprocedure), E'\r', '');
  for r in select * from (values
    ($q$(p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 2000000000)$q$,
     $q$(p_werte ->> 'max_aktionen_pro_lauf')::numeric between 0 and 500)$q$),
    ($q$(p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 2000000000)$q$,
     $q$(p_werte ->> 'max_glocken_pro_lauf')::numeric between 0 and 200)$q$)) w(alt, neu) loop
    v_n := (length(v_def) - length(replace(v_def, r.alt, ''))) / length(r.alt);
    v_da := (length(v_def) - length(replace(v_def, r.neu, ''))) / length(r.neu);
    if v_n = 0 and v_da = 1 then continue; end if;   -- schon so
    if v_n <> 1 then raise warning '003900 inverse : Anker % mal gefunden (erwartet : 1), netz_motor_einstellungen_setzen bleibt, wie es ist', v_n; return; end if;
    v_def := replace(v_def, r.alt, r.neu); v_neu := true;
  end loop;
  if v_neu then execute v_def; end if;
end $do$;
