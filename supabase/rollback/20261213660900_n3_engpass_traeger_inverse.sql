-- =============================================================================
-- INVERSE de 20261213660900_n3_engpass_traeger.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- REFUSE (55000) tant que n3:q2_reste_1213 est « an » (éteindre D'ABORD).
-- Retire les deux fonctions de lecture (n3_engpass_traeger, n3_engpass_an). La migration n'a créé aucune table et n'a écrit
-- aucune donnée : l'inverse n'en touche aucune.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213660900 refusé : n3:q2_reste_1213 est an' using errcode = '55000';
  end if;
end
$inv$;

drop function if exists public.n3_engpass_traeger();
drop function if exists public.n3_engpass_an();
