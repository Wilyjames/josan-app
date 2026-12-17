-- =============================================================================
-- INVERSE de 20261217410100_c14_krank_datum : le filtre zwilling_ablauf_kontrolle() est retiré, le corps renommé
-- zwilling_ablauf_kontrolle_c14roh() reprend son nom (corps de 20261213610000 à l'octet : il n'a jamais été réécrit) et ses
-- droits d'hier (authenticated, service_role). La fonction de clé est retirée. Aucune table, aucune ligne.
-- =============================================================================

do $c14ki$
begin
  if to_regprocedure('public.zwilling_ablauf_kontrolle_c14roh()') is null then return; end if;   -- migration non posée : rien
  execute 'drop function if exists public.zwilling_ablauf_kontrolle()';
  execute 'alter function public.zwilling_ablauf_kontrolle_c14roh() rename to zwilling_ablauf_kontrolle';
  execute 'revoke all on function public.zwilling_ablauf_kontrolle() from public, anon';
  execute 'grant execute on function public.zwilling_ablauf_kontrolle() to authenticated, service_role';
end
$c14ki$;

drop function if exists public.c14_krank_datum_an();
