-- Retour de 20261223671000 : les deux passages ajoutés s'en vont ; le reste du texte, tel qu'il est en base, ne bouge pas.
do $do$
declare
  r record; v_def text;
begin
  for r in select * from (values
    ('public.app_state_ma_projektion(text,text,jsonb)', $q$  if p_art = 'plan_woche' then   -- 20261223671000 : erst wählen, dann nur diese eine Sicht rechnen
    if public.app_state_b6_woche_sichtbar(p_key, v_akte.ma_name) then return public.app_state_ma_plan_sicht(p_wert, v_akte.ma_id, v_akte.ma_name); end if;
    return public.app_state_b6_woche_leer(p_wert);
  end if;
$q$),
    ('public.app_state_b6_woche_sichtbar(text,text)', $q$  -- 20261223671000 : eine ganz vergangene Woche ist in jedem Fall sichtbar (Variante b, unten) ; dafür wird nichts gelesen
  v_m := regexp_match(v_tag, '^([0-9]{1,2})\.([0-9]{1,2})-([0-9]{1,2})\.([0-9]{1,2})\.([0-9]{2})$');
  if v_m is not null then
    begin
      if make_date(case when v_m[2]::int > v_m[4]::int then 1999 + v_m[5]::int else 2000 + v_m[5]::int end, v_m[2]::int, v_m[1]::int) + 6
         < (now() at time zone 'Europe/Berlin')::date then return true; end if;
    exception when others then null;
    end;
  end if;
$q$)) w(f, stueck) loop
    if to_regprocedure(r.f) is null then continue; end if;
    v_def := replace(pg_get_functiondef(r.f::regprocedure), E'\r', '');
    if position(r.stueck in v_def) > 0 then execute replace(v_def, r.stueck, ''); end if;
  end loop;
end
$do$;
