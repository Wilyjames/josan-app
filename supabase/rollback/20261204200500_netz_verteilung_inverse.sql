-- =============================================================================
-- INVERSE de 20261204200500_netz_verteilung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:verteilung_1204"] = "an", OU qu'une version appliquée vaut encore (on la rend
-- d'abord par « Zurücksetzen » ; l'historique « qui, quand, pourquoi » ne se perd pas).
-- Les fonctions tombent ; la TABLE RESTE (avec son historique) et se relit au re-aller (create table if not exists). 0 DELETE.
-- Aucune fonction existante n'avait été redéfinie : rien à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:verteilung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200500 refusé : netz:verteilung_1204 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_verteilung_versionen') is not null
     and exists (select 1 from public.netz_verteilung_versionen v where v.art = 'anwenden'
                    and not exists (select 1 from public.netz_verteilung_versionen r where r.zurueck_auf = v.version)) then
    raise exception 'Inverse 20261204200500 refusé : eine übernommene Version gilt noch (erst zurücksetzen)' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_verteilung_zurueck(int, text);
drop function if exists public.netz_verteilung_uebernehmen(jsonb, text, text, jsonb, boolean);
drop function if exists public.netz_verteilung_lesen();
drop function if exists public.netz_verteilung_abbild(jsonb);
drop function if exists public.netz_verteilung_zustand();
drop function if exists public.netz_verteilung_lohn_schritte(text, jsonb);
drop function if exists public.netz_verteilung_lohn_funktion(text);
drop function if exists public.netz_verteilung_liste();
drop function if exists public.netz_verteilung_leitung();
drop function if exists public.netz_verteilung_an();
