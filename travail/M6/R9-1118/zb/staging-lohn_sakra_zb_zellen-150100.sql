CREATE OR REPLACE FUNCTION public.lohn_sakra_zb_zellen(p_tag text, p_name text)
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_w jsonb;
begin
  if p_tag is null or p_name is null then return '{}'::text[]; end if;
  begin
    select s.value::jsonb into v_w from public.app_state s where s.key = 'plan:week:' || p_tag;
  exception when others then return '{}'::text[];
  end;
  if jsonb_typeof(v_w -> 'blocks') is distinct from 'array' then return '{}'::text[]; end if;
  return coalesce((
    select array_agg(distinct c.zelle)
      from (select (b.nr - 1)::text || ':' || (d.nr - 1)::text as zelle,
                   case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then d.zelle ->> 2 else d.zelle ->> 1 end as roh
              from jsonb_array_elements(v_w -> 'blocks') with ordinality b(blk, nr)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) t(pers)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(t.pers) = 'array' then t.pers else '[]'::jsonb end) with ordinality d(zelle, nr)
             where jsonb_typeof(d.zelle) = 'array') c
     where strpos(lower(c.roh), split_part(p_name, ' ', 1)) > 0      -- préfiltre NÉCESSAIRE (voir l'en-tête)
       and public.app_state_ma_namensschluessel(c.roh) = p_name), '{}'::text[]);
end;
$function$

