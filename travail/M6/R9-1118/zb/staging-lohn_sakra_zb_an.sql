CREATE OR REPLACE FUNCTION public.lohn_sakra_zb_an()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select coalesce((select c.value ->> 'lohn:sakra_zeitbefunde_server_1118' = 'an'
                     from public.app_config c where c.key = 'read_from'), false);
$function$

