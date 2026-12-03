-- =============================================================================
-- INVERSE de 20261203000100_netz_messung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que zwilling:messung_1203 est « an » (éteindre D'ABORD).
-- Retire les SEULES fonctions neuves (netz_messung, netz_messung_werktage, netz_messung_an). Aucune table, aucune donnée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'zwilling:messung_1203' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261203000100 refusé : zwilling:messung_1203 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_messung(int);
drop function if exists public.netz_messung_werktage(date, date);
drop function if exists public.netz_messung_an();
