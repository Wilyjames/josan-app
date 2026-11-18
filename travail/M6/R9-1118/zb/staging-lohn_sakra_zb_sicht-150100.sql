CREATE OR REPLACE FUNCTION public.lohn_sakra_zb_sicht(p_wert jsonb, p_name text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select case
    when p_wert is null then null
    when jsonb_typeof(p_wert) <> 'object' then '{}'::jsonb
    when p_name is null then '{}'::jsonb
    else coalesce((
      with z as materialized (   -- UNE lecture de plan:week par semaine touchée
             select w.tag, public.lohn_sakra_zb_zellen(w.tag, p_name) as zellen
               from (select distinct e2.v -> 'ort' ->> 'weekTag' as tag
                       from jsonb_each(p_wert) e2(k, v)
                      where jsonb_typeof(e2.v) = 'object' and (e2.v -> 'ort' ->> 'weekTag') is not null) w),
           x as materialized (   -- eigen / team UNE fois par entrée
             select e.k, e.v,
                    (strpos(lower(coalesce(e.v #>> '{person,name}', '')), split_part(p_name, ' ', 1)) > 0      -- préfiltre NÉCESSAIRE
                       and p_name = coalesce(public.app_state_ma_namensschluessel(e.v #>> '{person,name}'), ''))
                    or (strpos(lower(split_part(e.k, '|p:', 2)), split_part(p_name, ' ', 1)) > 0
                       and p_name = coalesce(public.app_state_ma_namensschluessel(nullif(split_part(e.k, '|p:', 2), '')), '')) as eigen,
                    case when (e.v -> 'ort' ->> 'bi') ~ '^\d{1,4}$' and (e.v -> 'ort' ->> 'd') ~ '^\d{1,2}$'
                         then ((e.v -> 'ort' ->> 'bi')::int)::text || ':' || ((e.v -> 'ort' ->> 'd')::int)::text = any (coalesce(z.zellen, '{}'::text[]))
                         else false end as team
               from jsonb_each(p_wert) e(k, v)
               left join z on z.tag = e.v -> 'ort' ->> 'weekTag'
              where jsonb_typeof(e.v) = 'object')
      select jsonb_object_agg(x.k, case when x.eigen then x.v else jsonb_build_object(
               'sid', x.v -> 'sid', 'tag', x.v -> 'tag',
               'person', jsonb_build_object('name', x.v #> '{person,name}'),
               'ort', x.v -> 'ort',
               'quellen', case when jsonb_typeof(x.v -> 'quellen') = 'object'
                               then coalesce((select jsonb_object_agg(q.key, case when jsonb_typeof(q.value) = 'object'
                                                                               then jsonb_build_object('kanal', q.value -> 'kanal') else 'null'::jsonb end)
                                                from jsonb_each(x.v -> 'quellen') q), '{}'::jsonb)
                               else '{}'::jsonb end,
               'korrekturen', case when jsonb_typeof(x.v -> 'korrekturen') = 'array'
                                   then coalesce((select jsonb_agg(case when jsonb_typeof(c.e) = 'object' then jsonb_build_object(
                                                     'id', c.e -> 'id', 'art', c.e -> 'art', 'feld', c.e -> 'feld',
                                                     'minuten', c.e -> 'minuten', 'vorschlagMinuten', c.e -> 'vorschlagMinuten',
                                                     'abweichungMinuten', c.e -> 'abweichungMinuten',
                                                     'zurueckgenommen', case when coalesce(jsonb_typeof(c.e -> 'zurueckgenommen'), 'null') in ('null', 'boolean')
                                                                                  and coalesce((c.e ->> 'zurueckgenommen')::boolean, false) is false
                                                                             then 'null'::jsonb else 'true'::jsonb end)
                                                   else 'null'::jsonb end order by c.n)
                                                    from jsonb_array_elements(x.v -> 'korrekturen') with ordinality c(e, n)), '[]'::jsonb)
                                   else '[]'::jsonb end) end)
        from x
       where x.eigen or x.team), '{}'::jsonb)
  end;
$function$

