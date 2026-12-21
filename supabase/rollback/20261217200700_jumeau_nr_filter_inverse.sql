-- INVERSE de 20261217200700 (C8, ADAPT-JUMEAU-2) : si les filtres ont été passés à 1–40, ils reviennent à « [1-8] » (corps et
-- contrainte d'hier, à l'octet) ; puis la fonction est retirée. Aucune donnée touchée.
do $i$
begin
  if to_regprocedure('public.jumeau_nr_filter_setzen(boolean)') is not null then
    perform public.jumeau_nr_filter_setzen(false);
  end if;
end $i$;
drop function if exists public.jumeau_nr_filter_setzen(boolean);
