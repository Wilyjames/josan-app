-- =============================================================================
-- INVERSE de 20261204201000_netz_schritt_steuerung.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:schritt_steuerung_1204"] = "an", OU qu'il reste une version (l'historique « qui,
-- quand, pourquoi » ne se perd pas ; les Abläufe et les classes changés restent tels quels — on les rétablit par
-- « Zurücksetzen » d'abord). Les fonctions tombent ; la TABLE RESTE (vide) et se relit au re-aller (create table if not
-- exists). 0 DELETE. Aucune fonction existante n'avait été redéfinie : rien à rendre.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:schritt_steuerung_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204201000 refusé : zwilling:schritt_steuerung_1204 est an' using errcode = '55000';
  end if;
  if to_regclass('public.netz_schritt_steuerung_versionen') is not null and exists (select 1 from public.netz_schritt_steuerung_versionen) then
    raise exception 'Inverse 20261204201000 refusé : es gibt Versionen (netz_schritt_steuerung_versionen)' using errcode = '55000';
  end if;
end
$inv$;
drop function if exists public.netz_schritt_steuerung_ende(text, int, text, text, int, uuid);
drop function if exists public.netz_schritt_steuerung_ende_katalog();
drop function if exists public.netz_schritt_steuerung_lesen();
drop function if exists public.netz_schritt_steuerung_zurueck(int, text);
drop function if exists public.netz_schritt_steuerung_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_schritt_steuerung_pruefen(jsonb);
drop function if exists public.netz_schritt_steuerung_kern(jsonb, int, text);
drop function if exists public.netz_schritt_steuerung_tauschen(public.tagesbericht_ablaeufe, int, jsonb, int, jsonb);
drop function if exists public.netz_schritt_steuerung_ordnung_pruefen(text, int, int, boolean);
drop function if exists public.netz_schritt_steuerung_hebt(jsonb, jsonb);
drop function if exists public.netz_schritt_steuerung_lage(text, int, int);
drop function if exists public.netz_schritt_steuerung_schritt(jsonb, int);
drop function if exists public.netz_schritt_steuerung_rang(text);
drop function if exists public.netz_schritt_steuerung_grund(text);
drop function if exists public.netz_schritt_steuerung_leitung();
drop function if exists public.netz_schritt_steuerung_an();
