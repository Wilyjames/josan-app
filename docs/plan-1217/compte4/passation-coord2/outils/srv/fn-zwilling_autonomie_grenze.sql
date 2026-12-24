CREATE OR REPLACE FUNCTION public.zwilling_autonomie_grenze(p_id text)
 RETURNS integer
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select case when public.autonomie_ohne_deckel_tx() then
    (select case when public.zwilling_stufe5_tx() and public.zwilling_stufe5_schwelle(k.id) is not null then 5 else 4 end
       from public.zwilling_katalog k where k.id = p_id)
  else public.zwilling_autonomie_grenze_mit_deckel_1221(p_id) end;
$function$
;
