-- =============================================================================
-- INVERSE de 20261130160000_fuhrpark_protokoll_pflicht_server.sql — audit L6, 30.11.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Immédiat, sans DDL (la seule part sous interrupteur) :
--   update public.app_config set value = value - 'fuhrpark:fs_sperre_server_1130' where key = 'read_from';
-- Complet (la porte de la signature aussi) : ci-dessous. Aucune donnée touchée, aucun DELETE.
-- =============================================================================
drop trigger if exists trg_17_fuhrpark_protokoll_pflicht on public.app_state;
drop function if exists public.fuhrpark_protokoll_pflicht();
drop function if exists public._fz_fs_karte(jsonb, jsonb);
do $probe$
begin
  if to_regprocedure('public.dokumente_probe_wachen_angleichen()') is not null then
    perform public.dokumente_probe_wachen_angleichen();
  end if;
end
$probe$;
