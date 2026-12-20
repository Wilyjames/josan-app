-- INVERSE de 20261213720400_q7f_waechter_schutz_search_path.sql — n'efface rien : rend « public, pg_temp » à
-- notifications_waechter_schutz (son réglage de 20261113433298 / 20261213696100). Conditionnel comme l'aller.
do $q7f$
begin
  if to_regprocedure('public.notifications_waechter_schutz()') is not null then
    alter function public.notifications_waechter_schutz() set search_path = public, pg_temp;
  end if;
end
$q7f$;
