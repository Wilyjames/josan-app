-- =============================================================================
-- INVERSE de 20261204202210_netz_signal_regler_waechter_tage.sql (M40-T6AB, lot T6a-bis). JAMAIS JOUÉ D'OFFICE.
-- Refuse (55000) tant que `zwilling:signal_regler_1204` dit « an » : le navigateur lirait alors une fonction absente et
-- retomberait sur ses standards pendant que le serveur garde les seuils réglés (deux vérités).
-- Retire la seule fonction neuve. Aucune table, aucune donnée.
-- =============================================================================
do $$
begin
  if public.netz_signal_regler_an() then
    raise exception 'zwilling:signal_regler_1204 ist an — zuerst ausschalten' using errcode = '55000';
  end if;
end;
$$;

drop function if exists public.netz_signal_regler_waechter_tage();
