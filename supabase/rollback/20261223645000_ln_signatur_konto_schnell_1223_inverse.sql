-- RETOUR de 20261223645000 : la fonction d'avant. Rejouable. Aucune donnée.
do $c2$
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.t41_ln_signatur_konto()') and position('20261223645000' in p.prosrc) > 0) then
    execute $c2alt$CREATE OR REPLACE FUNCTION public.t41_ln_signatur_konto()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
declare
  v_uid  text := (select auth.uid())::text;
  v_teil text;
  v_ma   text;
  v_u    jsonb;
begin
  if v_uid is null then return new; end if;
  if coalesce((select c.value ->> 'ln:signatur_konto' from public.app_config c where c.key = 'read_from'), '') <> 'an' then
    return new;
  end if;
  if left(ltrim(left(coalesce(new.value, ''), 64)), 1) <> '[' then return new; end if;
  v_teil := nullif(current_setting('josan.dokument_teil', true), '');
  select nullif(btrim(p.mitarbeiter_id), '') into v_ma from public.profiles p where p.id = (select auth.uid());
  for v_u in
    with n as (
      select d ->> 'id' as id, u::jsonb as u
        from json_array_elements(new.value::json) d,
             json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                      then d -> 'unterschriften' else '[]'::json end) u
       where json_typeof(d) = 'object' and (v_teil is null or d ->> 'id' = v_teil)
    ), a as (
      select d ->> 'id' as id, u::jsonb as u
        from json_array_elements(case when tg_op = 'UPDATE'
                                           and left(ltrim(left(coalesce(old.value, ''), 64)), 1) = '['
                                      then old.value::json else '[]'::json end) d,
             json_array_elements(case when json_typeof(d) = 'object' and json_typeof(d -> 'unterschriften') = 'array'
                                      then d -> 'unterschriften' else '[]'::json end) u
       where json_typeof(d) = 'object' and (v_teil is null or d ->> 'id' = v_teil)
    )
    select n.u from n where not exists (select 1 from a where a.id is not distinct from n.id
                                                and coalesce(a.u ->> 'zone', '') = coalesce(n.u ->> 'zone', ''))
  loop
    if coalesce(btrim(v_u ->> 'konto'), '') <> v_uid then
      raise exception 'ln_signatur_konto: die Unterschrift (Zone %) ist nicht vom angemeldeten Konto', coalesce(v_u ->> 'zone', '?')
        using errcode = '42501', hint = 'Neu anmelden und erneut unterschreiben; nichts wurde geschrieben.';
    end if;
    if coalesce(btrim(v_u ->> 'maId'), '') <> '' and btrim(v_u ->> 'maId') is distinct from v_ma then
      raise exception 'ln_signatur_konto: die Unterschrift (Zone %) nennt eine fremde Mitarbeiterfiche', coalesce(v_u ->> 'zone', '?')
        using errcode = '42501', hint = 'Gleicher Name, anderes Konto: nichts wurde geschrieben.';
    end if;
  end loop;
  return new;
end
$function$$c2alt$;
  end if;
end
$c2$;
