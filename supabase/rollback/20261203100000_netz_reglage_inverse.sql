-- =============================================================================
-- INVERSE de 20261203100000_netz_reglage.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:rejeu_reglage_1203"] = "an", OU qu'il reste une version (l'historique « qui,
-- quand, pourquoi » ne se perd pas ; les Abläufe changés restent tels quels — on les rétablit par « Zurücksetzen » d'abord).
-- Les fonctions tombent ; la TABLE RESTE (vide) et se relit au re-aller (create table if not exists). 0 DELETE.
-- Aucune fonction existante n'avait été redéfinie : rien à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:rejeu_reglage_1203' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261203100000 refusé : zwilling:rejeu_reglage_1203 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_reglage_versionen') is not null and exists (select 1 from public.netz_reglage_versionen) then
    raise exception 'Inverse 20261203100000 refusé : es gibt Versionen (netz_reglage_versionen)' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_reglage_versionen();
drop function if exists public.netz_reglage_zurueck(int, text);
drop function if exists public.netz_reglage_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_reglage_schutz(text, int);
drop function if exists public.netz_reglage_schreiben(public.tagesbericht_ablaeufe, int, jsonb);
drop function if exists public.netz_reglage_schritt(jsonb, int);
drop function if exists public.netz_reglage_grund(text);
drop function if exists public.netz_reglage_leitung();
drop function if exists public.netz_reglage_an();
