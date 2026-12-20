-- =============================================================================
-- INVERSE de 20261213731400_n3_krank_ausfall.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- REFUSE (55000) tant que n3:q2_reste_1213 est « an » (éteindre D'ABORD).
-- FERME le déclencheur : sa fonction ne fait plus rien (elle rend à la première ligne). Le déclencheur, la fonction de
-- hachage, les faits « ausfall » déjà écrits et les propositions déjà posées dans la file du Netz RESTENT (une trace est
-- une donnée ; la Leitung les décide comme toute proposition). Aucune donnée effacée, aucun objet retiré.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213731400 refusé : n3:q2_reste_1213 est an' using errcode = '55000';
  end if;
end
$inv$;

create or replace function public.n3_abwesenheit_ausfall()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  return null;   -- inverse 20261213731400 : fermé, l'écriture des absences est celle d'hier
end;
$$;
revoke all on function public.n3_abwesenheit_ausfall() from public, anon, authenticated;
