-- INVERSE de 20261223663000 : les corps d'avant, à l'octet. Aucune donnée. REJOUABLE.
do $do$
declare
  c_brut constant text := 'public.verlauf_seite_brut(text,timestamptz,timestamptz,text,timestamptz,bigint,integer)';
  c_sub  constant text := $sub$(select coalesce(jsonb_object_agg(k, case when k in ('wert', 'std', 'feste', 'zusaetze', 'richtig')
                                                           and jsonb_typeof(v) <> 'null'
                                                       then to_jsonb('—'::text) else v end), '{}'::jsonb)
                from jsonb_each(p_payload -> 'details') e(k, v))$sub$;
  c_neu  constant text := $neu$public.verlauf_lohnsatz_details_1223(p_payload -> 'details')$neu$;
  c_a constant text := 'begin return ( /* 663000 */';
  c_e constant text := '/* 663000 */ ); end;';
  v_neu text; v_alt text; v_def text; r record;
begin
  if to_regprocedure(c_brut) is null then return; end if;
  if position('20261223663000' in (select prosrc from pg_proc where oid = to_regprocedure(c_brut))) > 0 then
    v_def := split_part(pg_get_functiondef(to_regprocedure(c_brut)), 'AS $function$', 1) || 'AS $function$' || $alt$
  select s.server_id, s.id, s.ts, s.domaene, s.aktion, s.akteur, s.rolle, s.ref,
         s.vorher, s.nachher, s.grund, s.details, s.dateien, s.demo, l.domaene
    from public.verlauf_seite(p_domaene, p_von, p_bis, p_ref, p_vor_am, p_vor_id, p_limit) s
    left join public.event_log l on l.id = s.server_id and l.am = s.ts
   order by s.ts desc, s.server_id desc
$alt$ || '$function$';
    execute replace(v_def, E'\n LANGUAGE plpgsql\n', E'\n LANGUAGE sql\n');
  end if;
  for r in select * from (values
    ('public.verlauf_wert_maske(text,text,jsonb,boolean,text)'),
    ('public.verlauf_details_maske(text,jsonb,boolean)'),
    ('public.verlauf_antrag_grund(text[],uuid,text,text,text,text,uuid,text)'),
    ('public.verlauf_lese_schluessel(jsonb,text,uuid,text)')) x(f) loop
    if to_regprocedure(r.f) is null then continue; end if;
    select prosrc into v_neu from pg_proc where oid = to_regprocedure(r.f);
    if left(v_neu, length(c_a)) <> c_a or right(v_neu, length(c_e)) <> c_e then continue; end if;
    v_alt := replace(substr(v_neu, length(c_a) + 1, length(v_neu) - length(c_a) - length(c_e)), '/* select */ ', 'select ');
    if r.f like '%details_maske%' then v_alt := replace(v_alt, c_neu, c_sub); end if;
    v_def := replace(pg_get_functiondef(to_regprocedure(r.f)), '$function$' || v_neu || '$function$', '$function$' || v_alt || '$function$');
    execute replace(v_def, E'\n LANGUAGE plpgsql\n', E'\n LANGUAGE sql\n');
  end loop;
  drop function if exists public.verlauf_lohnsatz_details_1223(jsonb);
end
$do$;
