-- Retour de 20261223657000 : le corps d'avant au caractère près.
do $c2$
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.dokumente_ma_kaesten(boolean)') and position('20261223657000' in p.prosrc) > 0) then return; end if;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.dokumente_ma_kaesten(p_demo boolean)
 RETURNS TABLE(tag text, montag date, bi integer)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_akte record;
  v_pf   text := case when coalesce(p_demo, false) then 'demo:plan:week:' else 'plan:week:' end;
begin
  select a.ma_id, a.ma_name into v_akte from public.app_state_ma_akte() a;
  if v_akte.ma_id is null and v_akte.ma_name is null then return; end if;
  return query
    select distinct substr(w.key, length(v_pf) + 1),
           (case when (w.v ->> 'monday') ~ '^\d{4}-\d{2}-\d{2}' then left(w.v ->> 'monday', 10)::date end),
           z.bi
      from (select a.key, case when jsonb_typeof(a.value::jsonb) = 'object' then a.value::jsonb end as v
              from public.app_state a
             where left(a.key, length(v_pf)) = v_pf and a.value is not null) w
     cross join lateral public.app_state_ma_woche_zellen(w.v) z
     where w.v is not null
       and ((v_akte.ma_id is not null and z.maid = v_akte.ma_id)
         or (v_akte.ma_name is not null and public.app_state_ma_namensschluessel(z.name) = v_akte.ma_name));
end;
$function$$c2alt$;
end $c2$;
