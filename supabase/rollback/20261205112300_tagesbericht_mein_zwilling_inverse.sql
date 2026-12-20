-- =============================================================================
-- INVERSE de 20261205112300_tagesbericht_mein_zwilling.sql — JAMAIS JOUÉ D'OFFICE.
-- Refus (55000) tant que read_from["zwilling:mein_zwilling_1205"] = "an" : l'éteindre d'abord.
-- Retire la seule fonction neuve (tagesbericht_mein_zwilling_lesen). Aucune donnée, aucune table, aucun droit existant
-- n'est touché (la migration n'en a créé ni changé aucun).
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:mein_zwilling_1205' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261205112300 refusé : zwilling:mein_zwilling_1205 est an — l''éteindre d''abord' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.tagesbericht_mein_zwilling_lesen();
