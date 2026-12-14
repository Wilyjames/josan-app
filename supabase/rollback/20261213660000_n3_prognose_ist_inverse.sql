-- =============================================================================
-- INVERSE de 20261213660000_n3_prognose_ist.sql — JAMAIS JOUÉ D'OFFICE (acte humain, à la main).
-- REFUSE (55000) tant que n3:q2_reste_1213 est « an » (éteindre D'ABORD).
-- Retire la policy de lecture et les quatre fonctions (merken, lesen, darf, an). La table public.n3_prognose_ist, ses
-- lignes et sa classe (tabellen_klassen) RESTENT : une prévision gardée est une donnée ; la retirer est une décision
-- humaine à part, hors de l'inverse. Sans policy ni porte, la table reste fermée (RLS armée). Aucune donnée touchée.
-- =============================================================================
do $inv$
begin
  if coalesce((select value ->> 'n3:q2_reste_1213' from public.app_config where key = 'read_from'), '') = 'an' then
    raise exception 'Inverse 20261213660000 refusé : n3:q2_reste_1213 est an' using errcode = '55000';
  end if;
end
$inv$;

drop policy if exists n3_prognose_ist_lesen on public.n3_prognose_ist;
drop function if exists public.n3_prognose_ist_merken(text, jsonb);
drop function if exists public.n3_prognose_ist_lesen(int);
drop function if exists public.n3_prognose_ist_darf();
drop function if exists public.n3_prognose_ist_an();
