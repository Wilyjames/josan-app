-- =============================================================================
-- INVERSE de 20261204201300_netz_d2_fuehrerschein.sql — M10 lot T15, 04.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. REFUSE (55000) tant que
-- read_from["fuhrpark:fuehrerschein_d2_1204"] = "an" (la fonction edge appelle alors le groupe).
-- La fonction du groupe tombe ; la carte de la maison (_fz_fs_karte) et tout le reste restent. Aucune donnée touchée ;
-- aucun DELETE. Rejouable.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'fuhrpark:fuehrerschein_d2_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201300 refusé : fuhrpark:fuehrerschein_d2_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.tagesbericht_netz_ereignisse_fuehrerschein();
