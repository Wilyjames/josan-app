-- =============================================================================
-- INVERSE de 20261201003000_netz_zwilling_verlauf.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:zwilling_verlauf_1201"] = "an", OU que la Steuerung (20261201003100) est
-- posée (jouer d'abord son inverse). Une fonction de LECTURE tombe ; aucune donnée n'existe ni n'est touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:zwilling_verlauf_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261201003000 refusé : netz:zwilling_verlauf_1201 est an' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_steuerung_anwenden(jsonb,jsonb,text,integer,uuid)') is not null then
    raise exception 'Inverse 20261201003000 refusé : zuerst das Inverse von 20261201003100 spielen' using errcode = '55000';
  end if;
  if to_regprocedure('public.netz_zwilling_verlauf_roh(integer,text)') is not null then   -- M9 (01.12) netz-steuerung-4 (hier : sans)
    raise exception 'Inverse 20261201003000 refusé : zuerst das Inverse von 20261201003300 spielen' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_zwilling_verlauf(int);
