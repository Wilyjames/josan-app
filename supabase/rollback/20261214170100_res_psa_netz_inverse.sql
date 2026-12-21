-- =============================================================================
-- INVERSE de 20261214170100_res_psa_netz.sql — AUTO-RES, 14.12.2026
-- JAMAIS JOUÉ D'OFFICE : seulement sur décision, après la pose. REFUSE (55000) tant que le domaine « res » peut agir
-- (public.autopilot_darf('res', 1) : clé maîtresse + clé du domaine) — éteindre d'abord : la fonction edge n'appelle plus
-- le groupe. Une fonction de groupe absente est ignorée par la fonction edge (comme hier). Aucune donnée touchée ; aucun DELETE.
-- =============================================================================
do $inv_garde$
begin
  if to_regprocedure('public.autopilot_darf(text, integer)') is not null and coalesce(public.autopilot_darf('res', 1), false) then
    raise exception 'Inverse 20261214170100 refusé : le domaine res est allumé — éteindre la clé d''abord' using errcode = '55000';
  end if;
end
$inv_garde$;

drop function if exists public.tagesbericht_netz_ereignisse_psa();
