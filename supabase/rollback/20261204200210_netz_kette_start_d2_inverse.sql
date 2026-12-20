-- =============================================================================
-- INVERSE de 20261204200210_netz_kette_start_d2.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:kette_start_d2_1204"] vaut « an ». La fonction de lecture tombe ; aucune donnée n'est touchée,
-- 0 DELETE ; la fonction edge (sous la clé seulement) ignore une fonction absente.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:kette_start_d2_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200210 refusé : netz:kette_start_d2_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.tagesbericht_netz_ereignisse_kette();
