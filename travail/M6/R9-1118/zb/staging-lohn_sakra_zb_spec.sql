CREATE OR REPLACE FUNCTION public.lohn_sakra_zb_spec(p_gk text, p_spec jsonb)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select case
    when p_gk = 'state:zeitbefunde' and jsonb_typeof(p_spec) = 'object' and not (p_spec ? 'ma')
         and public.lohn_sakra_zb_an()
      then p_spec || jsonb_build_object('ma', jsonb_build_object('projektor', 'zeitbefunde',
                                         'ohne', coalesce(p_spec -> 'ohne', '[]'::jsonb)))
    else p_spec end;
$function$

