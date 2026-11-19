-- 20261119130000 : interrupteur de retour du hotfix fuite Zeitbefunde (M3 tp8b).
-- lohn:zb_team_nur_sakra_1119 : défaut = FERMÉ (vue équipe au Sakra seul, comportement depuis 20261119120000).
-- Seule la valeur "aus" rouvre l'ancienne vue (toute personne planifiée dans la cellule). Ne rouvre jamais par défaut.

CREATE OR REPLACE FUNCTION public.lohn_sakra_zb_zellen_id(p_tag text, p_ma_id text, p_name text)
 RETURNS text[]
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_w jsonb;
begin
  if p_tag is null or (p_ma_id is null and p_name is null) then return '{}'::text[]; end if;
  begin
    select s.value::jsonb into v_w from public.app_state s where s.key = 'plan:week:' || p_tag;
  exception when others then return '{}'::text[];
  end;
  if jsonb_typeof(v_w -> 'blocks') is distinct from 'array' then return '{}'::text[]; end if;
  return coalesce((
    select array_agg(distinct c.zelle)
      from (select (b.nr - 1)::text || ':' || (d.nr - 1)::text as zelle,
                   (coalesce(d.zelle ->> 0, '') ~ '^\s*(150|175)(\s|$)' or coalesce(d.zelle ->> 6, '') ~ '^\s*(150|175)(\s|$)') as sakra,
                   case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then d.zelle ->> 2 else d.zelle ->> 1 end as roh,
                   nullif(btrim(case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then coalesce(d.zelle ->> 5, '') else coalesce(d.zelle ->> 4, '') end), '') as mid
              from jsonb_array_elements(v_w -> 'blocks') with ordinality b(blk, nr)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) t(pers)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(t.pers) = 'array' then t.pers else '[]'::jsonb end) with ordinality d(zelle, nr)
             where jsonb_typeof(d.zelle) = 'array') c
     where (c.sakra or coalesce((select rf.value ->> 'lohn:zb_team_nur_sakra_1119' from public.app_config rf where rf.key = 'read_from' and jsonb_typeof(rf.value) = 'object'), '') = 'aus')   -- 20261119130000 retour : seul "aus" rouvre
       -- 20261119 hotfix fuite : la vue équipe n'est ouverte qu'au Sakra (150/175) de la cellule
       and case when c.mid is not null then c.mid = p_ma_id
                else p_name is not null and strpos(lower(c.roh), split_part(p_name, ' ', 1)) > 0
                     and public.app_state_ma_namensschluessel(c.roh) = p_name end), '{}'::text[]);
end;
$function$
;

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
                   (coalesce(d.zelle ->> 0, '') ~ '^\s*(150|175)(\s|$)' or coalesce(d.zelle ->> 6, '') ~ '^\s*(150|175)(\s|$)') as sakra,
                   case when btrim(coalesce(d.zelle ->> 2, '')) <> '' then d.zelle ->> 2 else d.zelle ->> 1 end as roh
              from jsonb_array_elements(v_w -> 'blocks') with ordinality b(blk, nr)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(b.blk -> 'p') = 'array' then b.blk -> 'p' else '[]'::jsonb end) t(pers)
              cross join lateral jsonb_array_elements(case when jsonb_typeof(t.pers) = 'array' then t.pers else '[]'::jsonb end) with ordinality d(zelle, nr)
             where jsonb_typeof(d.zelle) = 'array') c
     where (c.sakra or coalesce((select rf.value ->> 'lohn:zb_team_nur_sakra_1119' from public.app_config rf where rf.key = 'read_from' and jsonb_typeof(rf.value) = 'object'), '') = 'aus')   -- 20261119130000 retour : seul "aus" rouvre
       -- 20261119 hotfix fuite : la vue équipe n'est ouverte qu'au Sakra (150/175) de la cellule
       and strpos(lower(c.roh), split_part(p_name, ' ', 1)) > 0      -- préfiltre NÉCESSAIRE (voir l'en-tête)
       and public.app_state_ma_namensschluessel(c.roh) = p_name), '{}'::text[]);
end;
$function$
;
