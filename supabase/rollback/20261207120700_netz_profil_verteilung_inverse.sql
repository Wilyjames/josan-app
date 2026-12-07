-- =============================================================================
-- INVERSE de 20261207120700_netz_profil_verteilung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["netz:profil_verteilung_1207"] = "an", OU qu'une version appliquée vaut encore (on la
-- reprend d'abord par « Zurücknehmen » dans la carte ; l'historique « qui, quand » ne se perd pas).
-- Les fonctions tombent ; la TABLE RESTE (avec son historique) et se relit au re-aller (create table if not exists). 0 DELETE.
-- Aucune fonction existante n'avait été redéfinie, aucun modèle n'avait été écrit par la migration : rien d'autre à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'netz:profil_verteilung_1207' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261207120700 refusé : netz:profil_verteilung_1207 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_profil_verteilung_versionen') is not null
     and exists (select 1 from public.netz_profil_verteilung_versionen v where v.art = 'anwenden'
                    and not exists (select 1 from public.netz_profil_verteilung_versionen r where r.zurueck_auf = v.version)) then
    raise exception 'Inverse 20261207120700 refusé : eine übernommene Profil-Verteilung gilt noch (erst zurücknehmen)' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_profil_verteilung_zurueck(int);
drop function if exists public.netz_profil_verteilung_uebernehmen(text);
drop function if exists public.netz_profil_verteilung_lesen();
drop function if exists public.netz_profil_verteilung_abbild(jsonb);
drop function if exists public.netz_profil_verteilung_zustand();
drop function if exists public.netz_profil_verteilung_liste();
drop function if exists public.netz_profil_verteilung_leitung();
drop function if exists public.netz_profil_verteilung_an();
