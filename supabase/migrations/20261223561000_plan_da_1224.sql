-- 20261223561000 · MA-1 (24.12.2026, compte 4, ordre COORD4) — plan_da() : y a-t-il un plan dans cette maison ?
--
-- CONSTAT : un Mitarbeiter qui n'a pas le droit de lire le plan et une maison toute neuve sans aucune semaine reçoivent la même réponse
--   (200, aucune ligne). L'app dit « Dein Plan konnte gerade nicht geladen werden » dans les deux cas : juste pour le premier, faux pour le second.
-- CORRECTIF : une lecture de plus, demandée SEULEMENT quand le plan est arrivé vide. Elle rend un oui ou un non, rien du contenu.
--   false = aucune semaine sur le serveur (ni liste plan:index, ni table plan_wochen) ; true = il y en a.
-- DROITS : compte connecté seulement. role_permissions, RLS et toutes les autres portes : inchangés. Aucune donnée touchée. Pas de clé :
--   tant que la fonction n'est pas posée, l'app dit « nicht geladen », comme avant.
-- ROLLBACK : supabase/rollback/20261223561000_plan_da_1224_inverse.sql
-- BANC : src/__tests__/ma1-arbeit-1223/plan-da-pglite.test.js
create or replace function public.plan_da()
returns boolean language sql stable security definer set search_path = '' as $$
  select case when auth.uid() is null then null else
       exists (select 1 from public.app_state a where a.key = 'plan:index' and btrim(coalesce(a.value, '')) not in ('', '[]', 'null'))
    or exists (select 1 from public.app_state a where a.key like 'plan:week:%')
    or exists (select 1 from public.plan_wochen w where w.deleted_at is null) end;
$$;
revoke all on function public.plan_da() from public, anon, authenticated;
grant execute on function public.plan_da() to authenticated, service_role;
