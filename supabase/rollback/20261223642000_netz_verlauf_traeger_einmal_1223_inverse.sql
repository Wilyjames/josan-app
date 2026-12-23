-- RETOUR de 20261223642000 : les lignes ajoutées à netz_zwilling_verlauf_roh sont retirées (le reste du corps en place ne bouge pas), puis la fonction interne.
do $c2$
declare
  v_oid oid := to_regprocedure('public.netz_zwilling_verlauf_roh(integer,text)');
begin
  if exists (select 1 from pg_catalog.pg_proc p where p.oid = v_oid and position('20261223642000' in p.prosrc) > 0) then
    execute replace(replace(pg_catalog.pg_get_functiondef(v_oid), $v$  -- 20261223642000 : tous les porteurs du mois en UNE lecture (netz_traeger_tage_1223) ; elle rend null si une des règles qu'elle applique a changé → le chemin d'hier, ci-dessous
  v_funktionen := public.netz_traeger_tage_1223(v_von, v_heute, v_von_ts);
  if v_funktionen is null then
$v$, ''), $n$  end if;   -- 20261223642000
$n$, '');
  end if;
end
$c2$;
drop function if exists public.netz_traeger_tage_1223(date, date, timestamptz);
