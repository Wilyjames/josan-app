-- INVERSE de 20261224004600_msgs_schnell_1224 : chaque fonction retrouve son corps d'avant, au caractère. Rejouable.
do $do$
declare
  r record; v_def text; v_n int; v_oid oid;
begin
  for r in select * from (values
    (1, 'public.app_state_ma_projektion(text,text,jsonb)',
     $q$                                                 where jsonb_typeof(m.e) = 'object' and btrim(coalesce(m.e ->> 'maId', '')) = v_akte.ma_id), '[]'::jsonb)   -- 20261224004600 : app_state_ma_ich, ohne Aufruf je Nachricht$q$,
     $q$                                                 where public.app_state_ma_ich(m.e, array['maId'], null, v_akte.ma_id, v_akte.ma_name)), '[]'::jsonb)$q$),
    (2, 'public.kv_zeilen_eintraege(text,jsonb)',
     $q$    if (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' and jsonb_typeof(s -> 'id') is distinct from 'array' then
      -- 20261224004600 : dieselbe Kennung wie kv_zeilen_eid, wenn sie EIN Feld ist, ohne vier Aufrufe je Eintrag
      return query select distinct on (y.i) coalesce(s ->> 'teil', ''), y.i, y.x
                     from (select t.x, t.o, case when jsonb_typeof(t.x) = 'object' then coalesce(t.x ->> coalesce(s ->> 'id', 'id'), '') end as i
                             from jsonb_array_elements(v_sub) with ordinality t(x, o)) y
                    where y.i <> ''
                    order by y.i, y.o;
    elsif (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then$q$,
     $q$    if (s ->> 'form') = 'liste' and jsonb_typeof(v_sub) = 'array' then$q$)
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
