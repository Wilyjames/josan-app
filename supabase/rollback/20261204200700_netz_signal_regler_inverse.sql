-- =============================================================================
-- INVERSE de 20261204200700_netz_signal_regler.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:signal_regler_1204"] = "an".
-- L'aller ne redéfinit AUCUNE fonction existante : il n'y a donc aucun corps à rétablir.
-- ① les fonctions neuves tombent (drop function = du code, pas des données) ;
-- ② les TABLES RESTENT (état et historique « qui, quand, pourquoi » gardés) et se relisent au re-aller
--    (create table if not exists). Sans les fonctions, aucune ligne de netz_signal_regler n'a d'effet. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:signal_regler_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200700 refusé : zwilling:signal_regler_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.netz_signal_regler_zurueck(int, text);
drop function if exists public.netz_signal_regler_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_signal_regler_lage();
drop function if exists public.netz_signal_regler_lesen();
drop function if exists public.netz_signal_regler_prio(text, int);
drop function if exists public.netz_signal_regler_tage(text);
drop function if exists public.netz_signal_regler_leitung();
drop function if exists public.netz_signal_regler_an();
drop function if exists public.netz_signal_regler_katalog();
