-- =============================================================================
-- INVERSE de 20261204200900_netz_funktion_last.sql — JAMAIS JOUÉ D'OFFICE (acte de M3, à la main).
-- REFUSE (55000) tant que read_from["zwilling:funktion_regler_1204"] = "an".
-- ① aucune fonction existante n'avait été redéfinie : il n'y a aucun corps à rétablir ;
-- ② les fonctions neuves tombent ; les TABLES RESTENT (état et historique « qui, quand, pourquoi » gardés) et se relisent au
--    re-aller (create table if not exists). Sans les fonctions, aucune ligne de netz_funktion_last n'a d'effet. 0 DELETE.
-- =============================================================================
do $inv$
begin
  if coalesce((select c.value ->> 'zwilling:funktion_regler_1204' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'Inverse 20261204200900 refusé : zwilling:funktion_regler_1204 est an' using errcode = '55000';
  end if;
end
$inv$;

-- ② les fonctions neuves
drop function if exists public.netz_funktion_last_lesen();
drop function if exists public.netz_funktion_last_zurueck(int, text);
drop function if exists public.netz_funktion_last_anwenden(jsonb, text, int, jsonb);
drop function if exists public.netz_funktion_last_wert(text);
drop function if exists public.netz_funktion_last_leitung();
drop function if exists public.netz_funktion_last_an();
