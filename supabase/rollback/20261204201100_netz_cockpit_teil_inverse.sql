-- =============================================================================
-- INVERSE de 20261204201100_netz_cockpit_teil.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que netz:cockpit_alle_1204 est « an » (éteindre D'ABORD : le Cockpit en lecture de l'Einsatzleitung et
-- des Abteilungen dirait « nicht gelesen »).
-- Retire les deux fonctions du lot. Aucune table, aucune donnée, aucune fonction existante touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:cockpit_alle_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204201100 refusé : netz:cockpit_alle_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_cockpit_teil();
drop function if exists public.netz_cockpit_alle_an();
