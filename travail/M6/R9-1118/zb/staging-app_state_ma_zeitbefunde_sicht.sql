CREATE OR REPLACE FUNCTION public.app_state_ma_zeitbefunde_sicht(p_wert jsonb, p_ma_id text, p_ma_name text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select case
    when public.lohn_sakra_zb_an() then public.lohn_sakra_zb_sicht(p_wert, p_ma_name) /* 20261118150000 sakra_zb */
    when p_wert is null then null
    when jsonb_typeof(p_wert) <> 'object' then '{}'::jsonb
    else coalesce((
      select jsonb_object_agg(x.k, x.v)
        from jsonb_each(p_wert) x(k, v)
       where jsonb_typeof(x.v) = 'object'
         and case
               when nullif(btrim(coalesce(x.v #>> '{person,maId}', '')), '') is not null
                 then p_ma_id is not null and btrim(x.v #>> '{person,maId}') = p_ma_id
               else p_ma_name is not null
                    and p_ma_name in (public.app_state_ma_namensschluessel(x.v #>> '{person,name}'),
                                      public.app_state_ma_namensschluessel(nullif(split_part(x.k, '|p:', 2), '')))
             end), '{}'::jsonb)
  end
$function$

