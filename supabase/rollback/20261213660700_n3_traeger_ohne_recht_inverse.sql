-- =============================================================================
-- INVERSE de 20261213660700_n3_traeger_ohne_recht.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- REFUSE (55000) tant que n3:q2_reste_1213 est « an » (éteindre D'ABORD).
-- Retire les trois fonctions (lecture seule). La migration n'a créé aucune table ni écrit aucune ligne : aucune donnée
-- n'est touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213660700 refusé : n3:q2_reste_1213 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.n3_traeger_ohne_recht();
drop function if exists public.n3_traeger_recht(text);
drop function if exists public.n3_traeger_ohne_recht_an();
