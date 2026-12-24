CREATE OR REPLACE FUNCTION public.planspiel_prognose_datiert_darf()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select auth.uid() is not null and cardinality(public.zwilling_konto_profile(auth.uid())) > 0;
$function$
;
