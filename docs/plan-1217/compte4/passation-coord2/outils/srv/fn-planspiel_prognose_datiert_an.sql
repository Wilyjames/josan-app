CREATE OR REPLACE FUNCTION public.planspiel_prognose_datiert_an()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce((select value ->> 'planspiel:prognose_datiert_1223' from public.app_config where key = 'read_from'), '') = 'an';
$function$
;
