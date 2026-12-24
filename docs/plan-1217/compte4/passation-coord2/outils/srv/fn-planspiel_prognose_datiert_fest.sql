CREATE OR REPLACE FUNCTION public.planspiel_prognose_datiert_fest()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  raise exception 'Eine festgehaltene Prognose wird nie geändert und nie gelöscht' using errcode = '55000';
end;
$function$
;
