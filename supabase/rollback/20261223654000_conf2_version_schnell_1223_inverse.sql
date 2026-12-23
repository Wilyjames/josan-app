-- Retour de 20261223654000 : le corps d'avant au caractère près.
do $c2$
begin
  if not exists (select 1 from pg_catalog.pg_proc p where p.oid = to_regprocedure('public.v2_conf2_version_geprueft(jsonb)') and position('20261223654000' in p.prosrc) > 0) then return; end if;
  execute $c2alt$CREATE OR REPLACE FUNCTION public.v2_conf2_version_geprueft(p_conf2 jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  r record;
  v_out jsonb := p_conf2;
begin
  if p_conf2 is null or jsonb_typeof(p_conf2) <> 'object' then return p_conf2; end if;
  for r in
    select distinct e.key as wk, sk.key as sk
      from jsonb_each(p_conf2) e(key, value)
      cross join lateral jsonb_each(case when jsonb_typeof(e.value -> 'schichten') = 'object' then e.value -> 'schichten' else '{}'::jsonb end) sk(key, value)
      join public.plan_wochen pw on pw.deleted_at is null and left(e.key, length(pw.tag) + 1) = pw.tag || '_'
      join public.plan_bloecke pb on pb.woche_id = pw.id
      join public.schichten s on s.block_id = pb.id
      join public.schicht_zeilen z on z.schicht_id = s.id
     where jsonb_typeof(sk.value) = 'object' and jsonb_typeof(sk.value -> 'snap') = 'object'
       and sk.value ->> 'st' in ('bestaetigt', 'abgelehnt', 'pendeln')
       and sk.key = 'b' || pb.block_index || ':t' || s.wochentag || ':p' || z.zeilen_index
       and ((sk.value -> 'snap' ? 'f'
             and lower(regexp_replace(btrim(coalesce(sk.value -> 'snap' ->> 'f', '')), '\s+', ' ', 'g'))
                 <> lower(regexp_replace(btrim(coalesce(z.funktion, '')), '\s+', ' ', 'g')))
         or (sk.value -> 'snap' ? 't'
             and lower(regexp_replace(btrim(coalesce(sk.value -> 'snap' ->> 't', '')), '\s+', ' ', 'g'))
                 <> lower(regexp_replace(btrim(coalesce(s.treffpunkt, '')), '\s+', ' ', 'g'))))
  loop
    v_out := v_out #- array[r.wk, 'schichten', r.sk];
  end loop;
  return v_out;
end;
$function$$c2alt$;
end $c2$;
