-- =============================================================================
-- INVERSE de 20261204200500_netz_verteilung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:verteilung_1204"] = "an", OU qu'il reste une version (l'historique « qui, quand,
-- pourquoi, avant / après » ne se perd pas ; une Verteilung übernommen se défait d'abord par « Zurücksetzen »).
-- Les fonctions tombent ; la TABLE RESTE (vide) et se relit au re-aller (create table if not exists). 0 DELETE.
-- Aucune fonction existante n'avait été redéfinie : rien à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select value->>'netz:verteilung_1204' from public.app_config where key='read_from'),'') = 'an' then
    raise exception 'Inverse 20261204200500 refusé : netz:verteilung_1204 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_verteilung_versionen') is not null and exists (select 1 from public.netz_verteilung_versionen) then
    raise exception 'Inverse 20261204200500 refusé : es gibt Versionen (netz_verteilung_versionen)' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_verteilung_zurueck(int, text);
drop function if exists public.netz_verteilung_uebernehmen(jsonb, text, text, jsonb);
drop function if exists public.netz_verteilung_lesen();
drop function if exists public.netz_verteilung_lohn(jsonb);
drop function if exists public.netz_verteilung_aufgabe(text, int, text);
drop function if exists public.netz_verteilung_grund(text);
drop function if exists public.netz_verteilung_zustand();
drop function if exists public.netz_verteilung_liste();
drop function if exists public.netz_verteilung_leitung();
drop function if exists public.netz_verteilung_an();
