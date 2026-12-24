-- =============================================================================
-- INVERSE de 20261220700500_v2_praeferenzen_1220 : le retour écrit avec le texte d'origine (docs/plan-1217/compte3/besoins/concept_v2_praeferenzen_1220.inverse.sql).
-- S'ARRÊTE si des données ont été saisies : rien n'est effacé. NE PAS JOUER EN PRODUCTION.
-- =============================================================================
do $wache$
declare v boolean := false;
begin
  if to_regclass('public.v2_praeferenzen') is not null then execute 'select exists (select 1 from public.v2_praeferenzen)' into v; end if;
  if v then raise exception '20261220700500 : es gibt erfasste Daten, der Rückbau hält an'; end if;
end
$wache$;
drop function if exists public.v2_praeferenz_loeschen(bigint);
drop function if exists public.v2_praeferenz_setzen(text, text, text, text);
drop function if exists public.v2_praeferenzen_lesen();
drop function if exists public.v2_praeferenzen_an();
drop table if exists public.v2_praeferenzen;   -- l'index v2_praeferenzen_eindeutig part avec la table
