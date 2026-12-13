-- INVERSE de 20261213720300_q7e_vorhersage_garde_search_path.sql — n'efface rien : rend « public, pg_temp » à la garde de
-- F5b (son réglage de 20261213710000). Conditionnel comme l'aller.
do $q7e$
begin
  if to_regprocedure('public.app_state_zwilling_vorhersage_garde()') is not null then
    alter function public.app_state_zwilling_vorhersage_garde() set search_path = public, pg_temp;
  end if;
end
$q7e$;
