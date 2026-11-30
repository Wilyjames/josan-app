-- =============================================================================
-- INVERSE de 20261201002000_netz_leitstand.sql — M9, 01.12.2026 (clé netz:leitstand_1201).
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose.
-- Ce qu'il fait, et RIEN D'AUTRE :
--  ① REFUSE (55000) tant que read_from["netz:leitstand_1201"] vaut "an" : d'abord éteindre la clé
--    (update public.app_config set value = value - 'netz:leitstand_1201' where key = 'read_from';), puis rejouer ;
--  ② retire la seule fonction de lecture posée, public.netz_leitstand(date). Aucune donnée n'existe pour elle, aucune
--    donnée n'est touchée. L'écran, sans elle, ne montre pas la section « Leitstand » (refus / erreur = rien).
-- Rejouable.
-- =============================================================================
do $$
begin
  if coalesce((select c.value ->> 'netz:leitstand_1201' = 'an' from public.app_config c where c.key = 'read_from'), false) then
    raise exception 'netz:leitstand_1201 ist an : zuerst den Schalter ausschalten, dann die Inverse' using errcode = '55000';
  end if;
end;
$$;
drop function if exists public.netz_leitstand(date);
